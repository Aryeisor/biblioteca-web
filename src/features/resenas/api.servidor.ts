import { cacheLife, cacheTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';
import { query } from '@/shared/api/nucleo';
import { obtener } from '@/shared/api/servidor';
import type { PaginaResenas } from '@/shared/api/tipos';

export const RESENAS_POR_PAGINA = 5;

/**
 * Reseñas públicas de un libro, la más reciente primero. Usa la etiqueta de libros a propósito:
 * una reseña nueva cambia la lista y el promedio a la vez.
 * Un error que sale de 'use cache' pierde su clase (ver obtenerLibro): quien llama solo puede
 * mostrar el mensaje genérico.
 */
export async function listarResenas(libroId: number, pagina: number): Promise<PaginaResenas> {
    'use cache';
    cacheLife('seconds');
    cacheTag(ETIQUETAS_CACHE.libros);

    return obtener<PaginaResenas>(
        `/libros/${libroId}/resenas${query({ pagina, limite: RESENAS_POR_PAGINA })}`,
    );
}
