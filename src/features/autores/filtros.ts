/** Filtros de /autores en la URL. Funciones puras: las usan el servidor y la barra de búsqueda. */

export interface FiltrosAutores {
    q: string;
    pagina: number;
}

export const LIMITE_AUTORES = 24;

type Parametros = Record<string, string | string[] | undefined> | URLSearchParams;

function primero(params: Parametros, clave: string): string | undefined {
    if (params instanceof URLSearchParams) return params.get(clave) ?? undefined;
    const valor = params[clave];
    return Array.isArray(valor) ? valor[0] : valor;
}

export function leerFiltrosAutores(params: Parametros): FiltrosAutores {
    const pagina = primero(params, 'pagina');
    const numero = pagina && /^\d+$/.test(pagina) ? Number(pagina) : 1;
    return {
        q: (primero(params, 'q') ?? '').trim().slice(0, 100),
        pagina: numero >= 1 && numero <= 10_000 ? numero : 1,
    };
}

/** Cambiar la búsqueda vuelve a la página 1. */
export function hrefAutores(actuales: FiltrosAutores, cambios: Partial<FiltrosAutores>): string {
    const pagina = 'q' in cambios ? 1 : (cambios.pagina ?? actuales.pagina);
    const q = cambios.q ?? actuales.q;
    const consulta = new URLSearchParams();
    if (q) consulta.set('q', q);
    if (pagina > 1) consulta.set('pagina', String(pagina));
    const texto = consulta.toString();
    return texto ? `/autores?${texto}` : '/autores';
}
