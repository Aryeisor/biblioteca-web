// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { lazy, Suspense } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { establecerToken } from '@/shared/api/cliente';
import { huboSesion, marcarSesion } from '@/shared/api/marca-sesion';
import { SesionProvider, useSesion } from './sesion';

function EstadoActual() {
    const { sesion } = useSesion();
    return (
        <p>{sesion.estado === 'autenticado' ? `hola ${sesion.usuario.nombre}` : sesion.estado}</p>
    );
}

/** Una API que reconoce la cookie de refresco de Ana. */
function apiConSesion() {
    return vi.fn((url: string) =>
        Promise.resolve(
            url.endsWith('/auth/refresh')
                ? respuesta(200, { token: 'nuevo' })
                : respuesta(200, { id: 1, nombre: 'Ana', email: 'ana@correo.com', rol: 'lector' }),
        ),
    );
}

function respuesta(status: number, cuerpo: unknown) {
    return new Response(JSON.stringify(cuerpo), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

beforeEach(() => {
    establecerToken(null);
    localStorage.clear();
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('SesionProvider al abrir la app', () => {
    it('un visitante que nunca inició sesión NO llama a la API', async () => {
        const fetch = vi.fn();
        vi.stubGlobal('fetch', fetch);
        render(
            <SesionProvider>
                <EstadoActual />
            </SesionProvider>,
        );

        expect(await screen.findByText('anonimo')).toBeInTheDocument();
        expect(fetch).not.toHaveBeenCalled();
    });

    it('si hubo sesión, la recupera con la cookie de refresco', async () => {
        marcarSesion();
        vi.stubGlobal('fetch', apiConSesion());
        render(
            <SesionProvider>
                <EstadoActual />
            </SesionProvider>,
        );

        expect(await screen.findByText('hola Ana')).toBeInTheDocument();
    });

    it('si hubo sesión pero ya venció (401), queda anónimo y deja de preguntar', async () => {
        marcarSesion();
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(respuesta(401, { message: 'Sin sesión' })),
        );
        render(
            <SesionProvider>
                <EstadoActual />
            </SesionProvider>,
        );

        expect(await screen.findByText('anonimo')).toBeInTheDocument();
        expect(huboSesion()).toBe(false);
    });
});

describe('useSesion en un bloque que se hidrata tarde', () => {
    it('empieza como el HTML del servidor aunque ya se sepa quién es', async () => {
        const contenedor = document.createElement('div');
        document.body.append(contenedor);
        contenedor.innerHTML = renderToString(
            <SesionProvider>
                <EstadoActual />
                <Suspense>
                    <EstadoActual />
                </Suspense>
            </SesionProvider>,
        );

        // En el navegador el segundo bloque llega después, cuando el test lo decide.
        let llegar = () => {};
        const Tardio = lazy(
            () =>
                new Promise<{ default: typeof EstadoActual }>((resolver) => {
                    llegar = () => resolver({ default: EstadoActual });
                }),
        );
        marcarSesion();
        vi.stubGlobal('fetch', apiConSesion());
        const errorHidratacion = vi.fn();
        const raiz = await act(() =>
            hydrateRoot(
                contenedor,
                <SesionProvider>
                    <EstadoActual />
                    <Suspense>
                        <Tardio />
                    </Suspense>
                </SesionProvider>,
                { onRecoverableError: errorHidratacion },
            ),
        );
        expect(await screen.findByText('hola Ana')).toBeInTheDocument();
        expect(screen.getByText('cargando')).toBeInTheDocument();

        await act(async () => llegar());
        expect(await screen.findAllByText('hola Ana')).toHaveLength(2);
        expect(errorHidratacion).not.toHaveBeenCalled();

        await act(() => raiz.unmount());
        contenedor.remove();
    });
});
