import { describe, expect, it } from 'vitest';
import { ErrorApi, ErrorRed, mensajeError } from './errores';

type Opciones = ConstructorParameters<typeof ErrorApi>[1];

const error = (status: number, extra: Partial<Opciones> = {}, mensaje = 'Mensaje de la API') =>
    new ErrorApi(mensaje, { ...extra, status });

describe('mensajeError', () => {
    it('explica la falta de conexión', () => {
        expect(mensajeError(new ErrorRed())).toMatch(/no pudimos conectar/i);
    });

    it('no muestra el texto técnico de un error desconocido', () => {
        expect(mensajeError(new TypeError('x is undefined'))).toBe(
            'No pudimos completar la acción. Inténtalo de nuevo.',
        );
    });

    describe('429', () => {
        it('dice cuánto esperar, en segundos o minutos', () => {
            expect(mensajeError(error(429, { reintentarEn: 30 }))).toContain('30 s');
            expect(mensajeError(error(429, { reintentarEn: 90 }))).toContain('2 min');
        });

        it('distingue los intentos de login por correo', () => {
            expect(
                mensajeError(error(429, { code: 'DEMASIADOS_INTENTOS', reintentarEn: 60 })),
            ).toBe('Demasiados intentos con este correo. Espera 1 min e inténtalo de nuevo.');
        });

        it('funciona sin Retry-After', () => {
            expect(mensajeError(error(429))).toBe(
                'Demasiados intentos. Vuelve a intentarlo más tarde.',
            );
        });
    });

    describe('5xx', () => {
        it('nunca muestra el mensaje interno del servidor', () => {
            expect(
                mensajeError(error(500, {}, 'relation "usuarios" does not exist')),
            ).not.toContain('relation');
        });

        it('da el código de la petición para soporte', () => {
            expect(mensajeError(error(503, { requestId: 'abc-123' }))).toContain('abc-123');
        });
    });

    it('decide por el code, no por el texto', () => {
        expect(mensajeError(error(403, { code: 'PERMISO_DENEGADO' }, 'Forbidden'))).toBe(
            'No tienes permiso para hacer esto.',
        );
    });

    it('explica el 403 de reseñar sin haber tenido el libro', () => {
        expect(mensajeError(error(403, { code: 'RESENA_REQUIERE_PRESTAMO' }, 'Forbidden'))).toBe(
            'Solo puedes reseñar un libro que hayas tenido prestado.',
        );
    });

    it('explica el 409 del límite de favoritos', () => {
        expect(mensajeError(error(409, { code: 'LIMITE_FAVORITOS' }))).toBe(
            'Llegaste al máximo de favoritos. Quita alguno para guardar otro.',
        );
    });

    it('deja pasar los mensajes de la API pensados para la persona (4xx)', () => {
        expect(mensajeError(error(409, {}, 'No hay ejemplares disponibles'))).toBe(
            'No hay ejemplares disponibles',
        );
    });
});
