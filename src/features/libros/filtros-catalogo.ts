import type { FiltroLibros } from '@/shared/api/tipos';

/**
 * Filtros del catálogo que viven en la URL (ux-ui.md: "todo se comparte con un enlace").
 * Funciones puras: las usan el servidor (leer la página, paginar) y el cliente (la barra de filtros).
 */

export const ORDENES = {
    catalogo: { ordenar: 'id', direccion: 'asc', etiqueta: 'Orden del catálogo' },
    'titulo-asc': { ordenar: 'titulo', direccion: 'asc', etiqueta: 'Título (A–Z)' },
    'titulo-desc': { ordenar: 'titulo', direccion: 'desc', etiqueta: 'Título (Z–A)' },
    'autor-asc': { ordenar: 'autor', direccion: 'asc', etiqueta: 'Autor (A–Z)' },
    'stock-desc': { ordenar: 'stock', direccion: 'desc', etiqueta: 'Más ejemplares disponibles' },
} as const;

export type ClaveOrden = keyof typeof ORDENES;

export const DISPONIBILIDADES = {
    todos: 'Todos',
    true: 'Solo disponibles',
    false: 'Solo agotados',
} as const;

export interface FiltrosCatalogo {
    q: string;
    disponible: 'true' | 'false' | null;
    autorId: number | null;
    genero: number | null;
    orden: ClaveOrden;
    pagina: number;
}

export const LIMITE_CATALOGO = 20;

const POR_DEFECTO: FiltrosCatalogo = {
    q: '',
    disponible: null,
    autorId: null,
    genero: null,
    orden: 'catalogo',
    pagina: 1,
};

type Parametros = Record<string, string | string[] | undefined> | URLSearchParams;

function primero(params: Parametros, clave: string): string | undefined {
    if (params instanceof URLSearchParams) return params.get(clave) ?? undefined;
    const valor = params[clave];
    return Array.isArray(valor) ? valor[0] : valor;
}

function enteroPositivo(texto: string | undefined, maximo: number): number | null {
    if (!texto || !/^\d+$/.test(texto)) return null;
    const numero = Number(texto);
    return numero >= 1 && numero <= maximo ? numero : null;
}

/**
 * Lee la URL tolerando valores inválidos: si alguien edita la URL a mano, se ignora lo que no
 * sirve en lugar de mostrar un error (la API respondería 400).
 */
export function leerFiltros(params: Parametros): FiltrosCatalogo {
    const disponible = primero(params, 'disponible');
    const orden = primero(params, 'orden');
    return {
        q: (primero(params, 'q') ?? '').trim().slice(0, 100),
        disponible: disponible === 'true' || disponible === 'false' ? disponible : null,
        autorId: enteroPositivo(primero(params, 'autorId'), 2_147_483_647),
        genero: enteroPositivo(primero(params, 'genero'), 2_147_483_647),
        orden: orden && orden in ORDENES ? (orden as ClaveOrden) : 'catalogo',
        pagina: enteroPositivo(primero(params, 'pagina'), 10_000) ?? 1,
    };
}

/** Traduce los filtros de la URL a la consulta de GET /libros. */
export function aConsultaApi(filtros: FiltrosCatalogo): FiltroLibros {
    const { ordenar, direccion } = ORDENES[filtros.orden];
    return {
        q: filtros.q || undefined,
        disponible: filtros.disponible ?? undefined,
        autorId: filtros.autorId ?? undefined,
        genero: filtros.genero ?? undefined,
        ordenar,
        direccion,
        pagina: filtros.pagina,
        limite: LIMITE_CATALOGO,
    };
}

export function hayFiltros(filtros: FiltrosCatalogo): boolean {
    return (
        filtros.q !== '' ||
        filtros.disponible !== null ||
        filtros.autorId !== null ||
        filtros.genero !== null
    );
}

/** El catálogo tal como se abre: sin filtros, en la primera página y en el orden normal. */
export function esInicio(filtros: FiltrosCatalogo): boolean {
    return !hayFiltros(filtros) && filtros.pagina === 1 && filtros.orden === POR_DEFECTO.orden;
}

/** El catálogo con un solo género. */
export function hrefGenero(genero: number): string {
    return hrefCatalogo(POR_DEFECTO, { genero });
}

/**
 * URL del catálogo con algunos filtros cambiados. Cambiar cualquier cosa que no sea la página
 * vuelve a la página 1 (ux-ui.md, sección 5). Los valores por defecto no se escriben en la URL.
 */
export function hrefCatalogo(actuales: FiltrosCatalogo, cambios: Partial<FiltrosCatalogo>): string {
    const soloPagina = Object.keys(cambios).every((clave) => clave === 'pagina');
    const f: FiltrosCatalogo = {
        ...actuales,
        ...cambios,
        pagina: soloPagina ? (cambios.pagina ?? 1) : 1,
    };

    const consulta = new URLSearchParams();
    if (f.q) consulta.set('q', f.q);
    if (f.disponible) consulta.set('disponible', f.disponible);
    if (f.autorId) consulta.set('autorId', String(f.autorId));
    if (f.genero) consulta.set('genero', String(f.genero));
    if (f.orden !== POR_DEFECTO.orden) consulta.set('orden', f.orden);
    if (f.pagina > 1) consulta.set('pagina', String(f.pagina));

    const texto = consulta.toString();
    return texto ? `/?${texto}` : '/';
}
