import { cacheLife, cacheTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';
import { ErrorApi } from '@/shared/api/errores';
import { query } from '@/shared/api/nucleo';
import { obtener } from '@/shared/api/servidor';
import type {
    FiltroLibros,
    GeneroConLibros,
    Libro,
    LibroDetalle,
    LibroPopular,
    PaginaLibros,
} from '@/shared/api/tipos';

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
 * Los más prestados en los últimos 30 días, de más a menos. La API ya los guarda unos minutos, así
 * que su `stock` puede ir atrasado: no se debe mostrar.
 */
export async function listarPopulares(): Promise<LibroPopular[]> {
    'use cache';
    cacheLife('minutes');
    cacheTag(ETIQUETAS_CACHE.libros);

    return (await obtener<{ data: LibroPopular[] }>('/libros/populares')).data;
}

/**
 * Los últimos libros agregados. Se ordena por id, que crece con cada libro nuevo: la API no expone
 * la fecha. Caché de minutos, como los géneros; crear un libro la refresca por la etiqueta.
 */
export async function listarRecientes(limite: number): Promise<Libro[]> {
    'use cache';
    cacheLife('minutes');
    cacheTag(ETIQUETAS_CACHE.libros);

    const consulta = query({ ordenar: 'id', direccion: 'desc', limite });
    return (await obtener<PaginaLibros>(`/libros${consulta}`)).data;
}

/**
 * Los libros de una fila de género del inicio. Caché de minutos y no de segundos, como listarLibros:
 * la fila no muestra `stock`, y así cada visita al inicio no suma peticiones a la API.
 */
export async function listarLibrosDeGenero(genero: number, limite: number): Promise<Libro[]> {
    'use cache';
    cacheLife('minutes');
    cacheTag(ETIQUETAS_CACHE.libros);

    return (await obtener<PaginaLibros>(`/libros${query({ genero, limite })}`)).data;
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
 * Los géneros cambian poco: caché de horas. `libros_count` depende de los libros: por eso también
 * lleva su etiqueta.
 * Quien la llame debe hacerlo en tiempo de petición (`connection()`), no al compilar.
 */
export async function listarGeneros(): Promise<GeneroConLibros[]> {
    'use cache';
    cacheLife('hours');
    cacheTag(ETIQUETAS_CACHE.generos);
    cacheTag(ETIQUETAS_CACHE.libros);

    return (await obtener<{ data: GeneroConLibros[] }>('/generos')).data;
}
