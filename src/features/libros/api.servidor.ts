import { cacheLife, cacheTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';
import { ErrorApi } from '@/shared/api/errores';
import { query } from '@/shared/api/nucleo';
import { obtener } from '@/shared/api/servidor';
import type { FiltroLibros, Genero, LibroDetalle, PaginaLibros } from '@/shared/api/tipos';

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

/**
 * Un libro por id (público), o null si no existe. Mismo caché corto que la lista: muestra el stock.
 *
 * El 404 se resuelve AQUÍ DENTRO y se devuelve null. Un error que sale de una función con
 * 'use cache' se serializa: llega fuera como un Error genérico, sin su clase, y
 * `instanceof ErrorApi` da false. Así un libro inexistente caía en error.tsx en lugar de not-found.
 * Lo detectó el test E2E de "no encontrado".
 */
export async function obtenerLibro(id: number): Promise<LibroDetalle | null> {
    'use cache';
    cacheLife('seconds');
    cacheTag(ETIQUETAS_CACHE.libros);

    try {
        return await obtener<LibroDetalle>(`/libros/${id}`);
    } catch (error) {
        if (error instanceof ErrorApi && error.status === 404) return null;
        throw error; // otro error: lo atrapa error.tsx
    }
}

/**
 * Lista cerrada de géneros (sembrada por migración, sin CRUD): caché de horas.
 * Quien la llame debe hacerlo en tiempo de petición (`connection()`), no al compilar.
 */
export async function listarGeneros(): Promise<Genero[]> {
    'use cache';
    cacheLife('hours');
    cacheTag(ETIQUETAS_CACHE.generos);

    return (await obtener<{ data: Genero[] }>('/generos')).data;
}
