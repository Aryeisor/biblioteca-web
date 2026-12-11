import { describe, expect, it } from 'vitest';
import { rutaInternaSegura } from './redireccion';

// Seguridad: "?volverA=" no puede mandar a la persona a otro sitio (redirección abierta).
describe('rutaInternaSegura', () => {
    it.each(['/', '/perfil', '/libros/12', '/mis-prestamos?estado=activos'])(
        'acepta la ruta interna %s',
        (ruta) => {
            expect(rutaInternaSegura(ruta)).toBe(ruta);
        },
    );

    it.each([
        ['https://malicioso.com', 'URL absoluta'],
        ['//malicioso.com', 'protocolo relativo'],
        ['/\\malicioso.com', 'barra invertida'],
        ['javascript:alert(1)', 'esquema javascript'],
        ['perfil', 'sin barra inicial'],
        ['/perfil\nSet-Cookie: x=1', 'salto de línea'],
        ['/\t/malicioso.com', 'tabulador'],
    ])('rechaza %j (%s)', (ruta) => {
        expect(rutaInternaSegura(ruta)).toBe('/');
    });

    it('usa el destino por defecto cuando no hay valor', () => {
        expect(rutaInternaSegura(null)).toBe('/');
        expect(rutaInternaSegura(undefined, '/panel')).toBe('/panel');
        expect(rutaInternaSegura('', '/panel')).toBe('/panel');
    });
});
