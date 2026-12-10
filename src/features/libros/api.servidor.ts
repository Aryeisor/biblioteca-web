import { cacheLife, cacheTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';
import { query } from '@/shared/api/nucleo';
import { obtener } from '@/shared/api/servidor';
import type { FiltroLibros, Libro, PaginaLibros } from '@/shared/api/tipos';

/**
 * Lista pública de libros, leída desde el servidor.
 * Se cachea pocos segundos: muestra `stock`, que cambia con cada préstamo. Aun así la interfaz
 * debe manejar el 409 "sin stock" al pedir un libro (la API es la autoridad).
 */
export async function listarLibros(filtro: FiltroLibros): Promise<PaginaLibros> {
    'use cache';
    cacheLife('seconds');
    cacheTag(ETIQUETAS_CACHE.libros);

    return obtener<PaginaLibros>(`/libros${query(filtro)}`);
}

/** Un libro por id (público). Mismo caché corto que la lista: muestra el stock. */
export async function obtenerLibro(id: number): Promise<Libro> {
    'use cache';
    cacheLife('seconds');
    cacheTag(ETIQUETAS_CACHE.libros);

    return obtener<Libro>(`/libros/${id}`);
}
