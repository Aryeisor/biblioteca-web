import { cacheLife } from 'next/cache';
import { query } from '@/shared/api/nucleo';
import { obtener } from '@/shared/api/servidor';
import type { FiltroLibros, PaginaLibros } from '@/shared/api/tipos';

/**
 * Lista pública de libros, leída desde el servidor.
 * Se cachea pocos segundos: muestra `stock`, que cambia con cada préstamo. Aun así la interfaz
 * debe manejar el 409 "sin stock" al pedir un libro (la API es la autoridad).
 */
export async function listarLibros(filtro: FiltroLibros): Promise<PaginaLibros> {
    'use cache';
    cacheLife('seconds');

    return obtener<PaginaLibros>(`/libros${query(filtro)}`);
}
