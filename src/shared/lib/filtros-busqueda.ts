/** Filtros mínimos de una lista con búsqueda y páginas (?q=&pagina=). Funciones puras. */
export interface FiltrosBusqueda {
    q: string;
    pagina: number;
}

type Parametros = Record<string, string | string[] | undefined> | URLSearchParams;

function primero(params: Parametros, clave: string): string | undefined {
    if (params instanceof URLSearchParams) return params.get(clave) ?? undefined;
    const valor = params[clave];
    return Array.isArray(valor) ? valor[0] : valor;
}

export function leerBusqueda(params: Parametros): FiltrosBusqueda {
    const pagina = primero(params, 'pagina');
    const numero = pagina && /^\d+$/.test(pagina) ? Number(pagina) : 1;
    return {
        q: (primero(params, 'q') ?? '').trim().slice(0, 100),
        pagina: numero >= 1 && numero <= 10_000 ? numero : 1,
    };
}

/** URL con la búsqueda cambiada. Cambiar el texto vuelve a la página 1. */
export function hrefBusqueda(
    base: string,
    actuales: FiltrosBusqueda,
    cambios: Partial<FiltrosBusqueda>,
): string {
    const pagina = 'q' in cambios ? 1 : (cambios.pagina ?? actuales.pagina);
    const q = cambios.q ?? actuales.q;
    const consulta = new URLSearchParams();
    if (q) consulta.set('q', q);
    if (pagina > 1) consulta.set('pagina', String(pagina));
    const texto = consulta.toString();
    return texto ? `${base}?${texto}` : base;
}
