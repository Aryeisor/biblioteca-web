'use server';

import { updateTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';

/**
 * Vacía la caché de autores tras crear, editar o eliminar (read-your-own-writes). También la de
 * libros: cada libro muestra el nombre de su autor. No llama a la API (ver libros/acciones.ts).
 */
export async function refrescarAutores(): Promise<void> {
    updateTag(ETIQUETAS_CACHE.autores);
    updateTag(ETIQUETAS_CACHE.libros);
}
