import { hrefBusqueda, leerBusqueda, type FiltrosBusqueda } from '@/shared/lib/filtros-busqueda';

export type FiltrosAutores = FiltrosBusqueda;
export const LIMITE_AUTORES = 24;
export const leerFiltrosAutores = leerBusqueda;

export function hrefAutores(actuales: FiltrosAutores, cambios: Partial<FiltrosAutores>): string {
    return hrefBusqueda('/autores', actuales, cambios);
}
