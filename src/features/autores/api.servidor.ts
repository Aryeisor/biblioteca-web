import { cacheLife, cacheTag } from 'next/cache';
import { query } from '@/shared/api/nucleo';
import { obtener } from '@/shared/api/servidor';
import type { PaginaAutores } from '@/shared/api/tipos';
import { LIMITE_AUTORES, type FiltrosAutores } from './filtros';

/** Los autores cambian poco: caché de horas (arquitectura-frontend.md, sección 4). */
export async function listarAutores(filtros: FiltrosAutores): Promise<PaginaAutores> {
    'use cache';
    cacheLife('hours');
    cacheTag('autores');

    return obtener<PaginaAutores>(
        `/autores${query({ q: filtros.q, pagina: filtros.pagina, limite: LIMITE_AUTORES })}`,
    );
}
