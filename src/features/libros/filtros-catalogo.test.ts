import { describe, expect, it } from 'vitest';
import {
    aConsultaApi,
    esInicio,
    hayFiltros,
    hrefCatalogo,
    leerFiltros,
    type FiltrosCatalogo,
} from './filtros-catalogo';

const base: FiltrosCatalogo = {
    q: '',
    disponible: null,
    autorId: null,
    genero: null,
    orden: 'catalogo',
    pagina: 1,
};

describe('leerFiltros', () => {
    it('sin parámetros da los valores por defecto', () => {
        expect(leerFiltros({})).toEqual(base);
    });

    it('lee una URL válida', () => {
        const params = new URLSearchParams(
            'q=  cien años &disponible=true&autorId=3&genero=2&orden=titulo-desc&pagina=2',
        );
        expect(leerFiltros(params)).toEqual({
            q: 'cien años',
            disponible: 'true',
            autorId: 3,
            genero: 2,
            orden: 'titulo-desc',
            pagina: 2,
        });
    });

    it('ignora lo que alguien escribió a mano en la URL', () => {
        expect(
            leerFiltros({
                disponible: 'quizas',
                autorId: '-1',
                genero: 'abc',
                orden: 'drop table',
                pagina: '0',
            }),
        ).toEqual(base);
        expect(leerFiltros({ pagina: '1e3', autorId: '99999999999', genero: '0' })).toEqual(base);
        expect(leerFiltros({ genero: '99999999999' })).toEqual(base);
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

    it('paginar conserva el género', () => {
        expect(hrefCatalogo({ ...base, genero: 2 }, { pagina: 3 })).toBe('/?genero=2&pagina=3');
    });

    it('cambiar el género vuelve a la página 1 y null lo quita', () => {
        expect(hrefCatalogo({ ...base, pagina: 4 }, { genero: 5 })).toBe('/?genero=5');
        expect(hrefCatalogo({ ...base, genero: 5 }, { genero: null })).toBe('/');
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
            genero: undefined,
            ordenar: 'autor',
            direccion: 'asc',
            pagina: 1,
            limite: 20,
        });
    });
});

describe('aConsultaApi con género', () => {
    it('envía el género elegido', () => {
        expect(aConsultaApi({ ...base, genero: 4 }).genero).toBe(4);
    });
});

describe('hayFiltros', () => {
    it('el orden y la página no cuentan como filtro', () => {
        expect(hayFiltros({ ...base, orden: 'titulo-asc', pagina: 3 })).toBe(false);
        expect(hayFiltros({ ...base, autorId: 2 })).toBe(true);
        expect(hayFiltros({ ...base, genero: 2 })).toBe(true);
    });
});

describe('esInicio', () => {
    it('solo es inicio sin filtros, en la página 1 y con el orden normal', () => {
        expect(esInicio(base)).toBe(true);
        expect(esInicio({ ...base, q: 'rayuela' })).toBe(false);
        expect(esInicio({ ...base, genero: 2 })).toBe(false);
        expect(esInicio({ ...base, pagina: 2 })).toBe(false);
        expect(esInicio({ ...base, orden: 'titulo-asc' })).toBe(false);
    });
});
