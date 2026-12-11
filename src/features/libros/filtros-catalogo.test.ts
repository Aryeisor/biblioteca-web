import { describe, expect, it } from 'vitest';
import {
    aConsultaApi,
    hayFiltros,
    hrefCatalogo,
    leerFiltros,
    type FiltrosCatalogo,
} from './filtros-catalogo';

const base: FiltrosCatalogo = {
    q: '',
    disponible: null,
    autorId: null,
    orden: 'catalogo',
    pagina: 1,
};

describe('leerFiltros', () => {
    it('sin parámetros da los valores por defecto', () => {
        expect(leerFiltros({})).toEqual(base);
    });

    it('lee una URL válida', () => {
        const params = new URLSearchParams(
            'q=  cien años &disponible=true&autorId=3&orden=titulo-desc&pagina=2',
        );
        expect(leerFiltros(params)).toEqual({
            q: 'cien años',
            disponible: 'true',
            autorId: 3,
            orden: 'titulo-desc',
            pagina: 2,
        });
    });

    it('ignora lo que alguien escribió a mano en la URL', () => {
        expect(
            leerFiltros({ disponible: 'quizas', autorId: '-1', orden: 'drop table', pagina: '0' }),
        ).toEqual(base);
        expect(leerFiltros({ pagina: '1e3', autorId: '99999999999' })).toEqual(base);
    });

    it('con un parámetro repetido usa el primero', () => {
        expect(leerFiltros({ pagina: ['3', '7'] }).pagina).toBe(3);
    });

    it('corta la búsqueda a 100 caracteres', () => {
        expect(leerFiltros({ q: 'a'.repeat(500) }).q).toHaveLength(100);
    });
});

describe('hrefCatalogo', () => {
    it('no escribe en la URL los valores por defecto', () => {
        expect(hrefCatalogo(base, {})).toBe('/');
    });

    it('cambiar un filtro vuelve a la página 1', () => {
        expect(hrefCatalogo({ ...base, pagina: 4 }, { disponible: 'true' })).toBe(
            '/?disponible=true',
        );
    });

    it('cambiar solo la página conserva los filtros', () => {
        expect(hrefCatalogo({ ...base, q: 'borges' }, { pagina: 3 })).toBe('/?q=borges&pagina=3');
    });

    it('codifica la búsqueda', () => {
        expect(hrefCatalogo(base, { q: 'año & día' })).toBe('/?q=a%C3%B1o+%26+d%C3%ADa');
    });
});

describe('aConsultaApi', () => {
    it('traduce el orden y omite lo vacío', () => {
        expect(aConsultaApi({ ...base, orden: 'autor-asc' })).toEqual({
            q: undefined,
            disponible: undefined,
            autorId: undefined,
            ordenar: 'autor',
            direccion: 'asc',
            pagina: 1,
            limite: 20,
        });
    });
});

describe('hayFiltros', () => {
    it('el orden y la página no cuentan como filtro', () => {
        expect(hayFiltros({ ...base, orden: 'titulo-asc', pagina: 3 })).toBe(false);
        expect(hayFiltros({ ...base, autorId: 2 })).toBe(true);
    });
});
