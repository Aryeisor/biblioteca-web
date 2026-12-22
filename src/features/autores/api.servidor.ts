import { cacheLife, cacheTag } from 'next/cache';
import { ETIQUETAS_CACHE } from '@/shared/api/etiquetas-cache';
import { query } from '@/shared/api/nucleo';
import { obtener } from '@/shared/api/servidor';
import type { PaginaAutores } from '@/shared/api/tipos';
import { LIMITE_AUTORES, type FiltrosAutores } from './filtros';

/**
 * Los autores cambian poco: caché de horas (arquitectura-frontend.md, sección 4).
 * `libros_count` depende de los libros: por eso también lleva su etiqueta.
 */
export async function listarAutores(filtros: FiltrosAutores): Promise<PaginaAutores> {
    'use cache';
    cacheLife('hours');
    cacheTag(ETIQUETAS_CACHE.autores);
    cacheTag(ETIQUETAS_CACHE.libros);

    return obtener<PaginaAutores>(
        `/autores${query({ q: filtros.q, pagina: filtros.pagina, limite: LIMITE_AUTORES })}`,
    );
}
