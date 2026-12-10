import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type {
    FiltroPrestamos,
    PaginaPrestamos,
    Prestamo,
    PrestamoEntrada,
} from '@/shared/api/tipos';

export function listarPrestamos(filtro: FiltroPrestamos): Promise<PaginaPrestamos> {
    return pedir<PaginaPrestamos>(`/prestamos${query(filtro)}`);
}

/** Un lector siempre presta a su nombre (la API ignora usuarioId). El personal puede indicarlo. */
export function crearPrestamo(datos: PrestamoEntrada): Promise<Prestamo> {
    return pedir<Prestamo>('/prestamos', { method: 'POST', body: JSON.stringify(datos) });
}

/** Solo personal. El 409 sin code significa "ya estaba devuelto". */
export function devolverPrestamo(id: number): Promise<Prestamo> {
    return pedir<Prestamo>(`/prestamos/${id}/devolver`, { method: 'PATCH' });
}
