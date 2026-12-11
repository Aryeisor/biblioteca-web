import { describe, expect, it } from 'vitest';
import { hrefBusqueda, leerBusqueda } from './filtros-busqueda';

describe('leerBusqueda', () => {
    it('limpia el texto y valida la página', () => {
        expect(leerBusqueda({ q: '  ana ', pagina: '2' })).toEqual({ q: 'ana', pagina: 2 });
        expect(leerBusqueda(new URLSearchParams('pagina=abc'))).toEqual({ q: '', pagina: 1 });
        expect(leerBusqueda({ pagina: '10001' }).pagina).toBe(1);
    });
});

describe('hrefBusqueda', () => {
    const actuales = { q: 'ana', pagina: 3 };

    it('cambiar el texto vuelve a la página 1', () => {
        expect(hrefBusqueda('/panel/usuarios', actuales, { q: 'luis' })).toBe(
            '/panel/usuarios?q=luis',
        );
    });

    it('borrar el texto deja la URL limpia', () => {
        expect(hrefBusqueda('/autores', actuales, { q: '' })).toBe('/autores');
    });

    it('cambiar la página conserva el texto', () => {
        expect(hrefBusqueda('/autores', actuales, { pagina: 4 })).toBe('/autores?q=ana&pagina=4');
    });
});
