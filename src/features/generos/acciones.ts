'use server';

import { updateTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';

/**
 * Vacía la caché de géneros tras crear, renombrar o eliminar (read-your-own-writes). También la de
 * libros: cada libro muestra los nombres de sus géneros. No llama a la API (ver libros/acciones.ts).
 */
export async function refrescarGeneros(): Promise<void> {
    updateTag(ETIQUETAS_CACHE.generos);
    updateTag(ETIQUETAS_CACHE.libros);
}
