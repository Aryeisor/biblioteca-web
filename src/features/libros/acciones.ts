'use server';

import { updateTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';

/**
 * Server Action que SOLO vacía la caché de libros de Next, para que quien acaba de prestar o
 * devolver vea el stock real de inmediato (patrón "read-your-own-writes" de la documentación).
 * No llama a la API ni usa el token, así que no contradice la decisión D7.
 * Es un endpoint público: lo peor que alguien puede hacer es forzar una lectura fresca de la API.
 */
export async function refrescarLibros(): Promise<void> {
    updateTag(ETIQUETAS_CACHE.libros);
}
