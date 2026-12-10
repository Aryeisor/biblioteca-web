import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type {
    FiltroLibros,
    Libro,
    LibroEntrada,
    PaginaAutores,
    PaginaLibros,
} from '@/shared/api/tipos';

/**
 * Lista de libros desde el NAVEGADOR (pantallas con sesión como el mostrador, que necesitan
 * el dato fresco). El catálogo público usa api.servidor.ts.
 */
export function listarLibrosCliente(filtro: FiltroLibros): Promise<PaginaLibros> {
    return pedir<PaginaLibros>(`/libros${query(filtro)}`);
}

export function crearLibro(datos: LibroEntrada): Promise<Libro> {
    return pedir<Libro>('/libros', { method: 'POST', body: JSON.stringify(datos) });
}

/** PUT reemplaza TODO el libro: se envían siempre los cuatro campos (sin stock quedaría en 0). */
export function actualizarLibro(id: number, datos: LibroEntrada): Promise<Libro> {
    return pedir<Libro>(`/libros/${id}`, { method: 'PUT', body: JSON.stringify(datos) });
}

/** El valor es el TOTAL de ejemplares disponibles, no un incremento. */
export function actualizarStock(id: number, stock: number): Promise<Libro> {
    return pedir<Libro>(`/libros/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ stock }),
    });
}

export function eliminarLibro(id: number): Promise<void> {
    return pedir<void>(`/libros/${id}`, { method: 'DELETE' });
}

/**
 * Autores para el selector del formulario (hasta 100, el máximo de la API). Libros pide su propia
 * lista en lugar de importar la feature de autores (regla de dependencias).
 */
export function listarAutoresParaSelector(): Promise<PaginaAutores> {
    return pedir<PaginaAutores>('/autores?limite=100');
}
