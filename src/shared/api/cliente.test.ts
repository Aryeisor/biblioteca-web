// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { establecerToken, pedir, refrescarSesion } from './cliente';
import { ErrorApi } from './errores';
import { huboSesion } from './marca-sesion';

function respuesta(status: number, cuerpo?: unknown) {
    return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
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

describe('marca "hubo sesión"', () => {
    it('se pone al recibir un token y se quita al borrarlo (cerrar sesión)', () => {
        establecerToken('token-de-prueba');
        expect(huboSesion()).toBe(true);
        establecerToken(null);
        expect(huboSesion()).toBe(false);
    });

    it('un refresh exitoso la pone', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(200, { token: 'nuevo' })));
        await expect(refrescarSesion()).resolves.toBe(true);
        expect(huboSesion()).toBe(true);
    });

    it('un 401 la quita: la sesión ya no existe y no hay que volver a preguntar', async () => {
        establecerToken('viejo');
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(respuesta(401, { message: 'Sin sesión' })),
        );
        await expect(refrescarSesion()).resolves.toBe(false);
        expect(huboSesion()).toBe(false);
    });

    it('un 429 NO la quita: demasiadas peticiones no significa que la sesión terminó', async () => {
        establecerToken('vigente');
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                respuesta(429, {
                    message: 'Demasiadas peticiones',
                    code: 'DEMASIADOS_REFRESCOS',
                }),
            ),
        );
        await expect(refrescarSesion()).rejects.toBeInstanceOf(ErrorApi);
        expect(huboSesion()).toBe(true);
    });

    it('varias peticiones a la vez comparten UN solo refresh (rotación del token)', async () => {
        const fetch = vi.fn().mockResolvedValue(respuesta(200, { token: 'nuevo' }));
        vi.stubGlobal('fetch', fetch);
        await Promise.all([refrescarSesion(), refrescarSesion(), refrescarSesion()]);
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});

describe('pedir con un archivo', () => {
    it('respeta su tipo, y si el token venció lo vuelve a enviar entero', async () => {
        establecerToken('vencido');
        const fetchFalso = vi
            .fn()
            .mockResolvedValueOnce(respuesta(401, { message: 'x', code: 'TOKEN_EXPIRADO' }))
            .mockResolvedValueOnce(respuesta(200, { token: 'nuevo' }))
            .mockResolvedValueOnce(respuesta(200, { id: 1 }));
        vi.stubGlobal('fetch', fetchFalso);
        const archivo = new File(['imagen'], 'portada.png', { type: 'image/png' });

        await pedir('/libros/1/portada', {
            method: 'PUT',
            headers: { 'Content-Type': archivo.type },
            body: archivo,
        });

        const [ruta, init] = fetchFalso.mock.calls[2] as [string, RequestInit];
        expect(ruta).toMatch(/\/libros\/1\/portada$/);
        expect(init.body).toBe(archivo);
        const headers = new Headers(init.headers);
        expect(headers.get('Content-Type')).toBe('image/png');
        expect(headers.get('Authorization')).toBe('Bearer nuevo');
    });

    it('un cuerpo sin tipo sigue siendo JSON', async () => {
        const fetchFalso = vi.fn().mockResolvedValue(respuesta(200, {}));
        vi.stubGlobal('fetch', fetchFalso);
        await pedir('/libros', { method: 'POST', body: '{}' });
        const [, init] = fetchFalso.mock.calls[0] as [string, RequestInit];
        expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
    });
});

describe('a dónde va cada petición', () => {
    it('/auth va por esta misma app, para que viaje la cookie; el resto, directo a la API', async () => {
        const fetchFalso = vi.fn(() => Promise.resolve(respuesta(200, { token: 'nuevo' })));
        vi.stubGlobal('fetch', fetchFalso);
        await refrescarSesion();
        await pedir('/auth/me');
        await pedir('/prestamos');
        expect(fetchFalso.mock.calls.map(([url]: unknown[]) => url)).toEqual([
            '/auth/refresh',
            '/auth/me',
            'http://localhost:3000/prestamos',
        ]);
    });
});
