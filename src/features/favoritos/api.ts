import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type { IdsFavoritos, PaginaLibros } from '@/shared/api/tipos';

const FAVORITOS_POR_PAGINA = 24;

/** Mis libros favoritos, el más reciente primero. Misma forma que el catálogo. */
export function listarFavoritos(
    pagina: number,
    limite = FAVORITOS_POR_PAGINA,
): Promise<PaginaLibros> {
    return pedir<PaginaLibros>(`/favoritos${query({ pagina, limite })}`);
}

/** Ids de mis favoritos. Una sola petición pinta todos los corazones (máximo 1000, sin paginar). */
export async function listarIdsFavoritos(): Promise<number[]> {
    return (await pedir<IdsFavoritos>('/favoritos/ids')).data;
}

/** PUT y DELETE son idempotentes: repetirlos no falla ni duplica. */
export function marcarFavorito(libroId: number): Promise<void> {
    return pedir<void>(`/favoritos/${libroId}`, { method: 'PUT' });
}

export function desmarcarFavorito(libroId: number): Promise<void> {
    return pedir<void>(`/favoritos/${libroId}`, { method: 'DELETE' });
}
