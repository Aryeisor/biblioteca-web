// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { establecerToken, refrescarSesion } from './cliente';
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
            vi
                .fn()
                .mockResolvedValue(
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
