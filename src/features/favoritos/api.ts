import { pedir } from '@/shared/api/cliente';
import type { IdsFavoritos } from '@/shared/api/tipos';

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
