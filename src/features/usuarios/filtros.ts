import type { Rol } from '@/shared/api/tipos';

export interface FiltrosUsuarios {
    q: string;
    rol: Rol | null;
    pagina: number;
}

export const LIMITE_USUARIOS = 20;
const ROLES: readonly Rol[] = ['lector', 'bibliotecario', 'admin'];

export function leerFiltrosUsuarios(params: URLSearchParams): FiltrosUsuarios {
    const rol = params.get('rol');
    const pagina = params.get('pagina');
    const numero = pagina && /^\d+$/.test(pagina) ? Number(pagina) : 1;
    return {
        q: (params.get('q') ?? '').trim().slice(0, 100),
        rol: ROLES.includes(rol as Rol) ? (rol as Rol) : null,
        pagina: numero >= 1 && numero <= 10_000 ? numero : 1,
    };
}

/** Cambiar búsqueda o rol vuelve a la página 1. */
export function hrefUsuarios(actuales: FiltrosUsuarios, cambios: Partial<FiltrosUsuarios>): string {
    const soloPagina = Object.keys(cambios).every((clave) => clave === 'pagina');
    const f = { ...actuales, ...cambios, pagina: soloPagina ? (cambios.pagina ?? 1) : 1 };
    const consulta = new URLSearchParams();
    if (f.q) consulta.set('q', f.q);
    if (f.rol) consulta.set('rol', f.rol);
    if (f.pagina > 1) consulta.set('pagina', String(f.pagina));
    const texto = consulta.toString();
    return texto ? `/panel/usuarios?${texto}` : '/panel/usuarios';
}
