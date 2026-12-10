import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type { FiltroLibros, PaginaLibros } from '@/shared/api/tipos';

/**
 * Lista de libros desde el NAVEGADOR (pantallas con sesión como el mostrador, que necesitan
 * el dato fresco). El catálogo público usa api.servidor.ts.
 */
export function listarLibrosCliente(filtro: FiltroLibros): Promise<PaginaLibros> {
    return pedir<PaginaLibros>(`/libros${query(filtro)}`);
}
