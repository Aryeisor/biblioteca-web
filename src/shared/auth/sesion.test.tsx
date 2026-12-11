// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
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
        vi.stubGlobal(
            'fetch',
            vi.fn((url: string) =>
                Promise.resolve(
                    url.endsWith('/auth/refresh')
                        ? respuesta(200, { token: 'nuevo' })
                        : respuesta(200, {
                              id: 1,
                              nombre: 'Ana',
                              email: 'ana@correo.com',
                              rol: 'lector',
                          }),
                ),
            ),
        );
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
