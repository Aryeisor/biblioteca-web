import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type {
    FiltroLibros,
    Genero,
    LibroDetalle,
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

/** El listado no trae `descripcion` ni el resumen de reseñas: el detalle sí. */
export function obtenerLibroCliente(id: number): Promise<LibroDetalle> {
    return pedir<LibroDetalle>(`/libros/${id}`);
}

/** Todos los géneros (sin paginar, ordenados por nombre). */
export function listarGenerosCliente(): Promise<{ data: Genero[] }> {
    return pedir<{ data: Genero[] }>('/generos');
}

export function crearLibro(datos: LibroEntrada): Promise<LibroDetalle> {
    return pedir<LibroDetalle>('/libros', { method: 'POST', body: JSON.stringify(datos) });
}

/** PUT reemplaza el libro (sin stock quedaría en 0); descripcion y generoIds ausentes se conservan. */
export function actualizarLibro(id: number, datos: LibroEntrada): Promise<LibroDetalle> {
    return pedir<LibroDetalle>(`/libros/${id}`, { method: 'PUT', body: JSON.stringify(datos) });
}

/** El valor es el TOTAL de ejemplares disponibles, no un incremento. */
export function actualizarStock(id: number, stock: number): Promise<LibroDetalle> {
    return pedir<LibroDetalle>(`/libros/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ stock }),
    });
}

export function eliminarLibro(id: number): Promise<void> {
    return pedir<void>(`/libros/${id}`, { method: 'DELETE' });
}

/**
 * Pone o cambia la portada. El cuerpo es el archivo tal cual, no un formulario. Un `File` se puede
 * leer varias veces: si el token venció, `pedir` repite la subida sin volver a elegirlo.
 */
export function guardarPortada(id: number, archivo: File): Promise<LibroDetalle> {
    return pedir<LibroDetalle>(`/libros/${id}/portada`, {
        method: 'PUT',
        headers: { 'Content-Type': archivo.type },
        body: archivo,
    });
}

export function quitarPortada(id: number): Promise<void> {
    return pedir<void>(`/libros/${id}/portada`, { method: 'DELETE' });
}

/**
 * Autores que coinciden con el texto, para el formulario. Libros pide su propia lista en lugar de
 * importar la feature de autores (regla de dependencias).
 * shortcut: solo los 20 primeros; si un nombre completo coincide con más de 20, agregar «Ver más».
 */
export function listarAutoresParaSelector(q: string): Promise<PaginaAutores> {
    return pedir<PaginaAutores>(`/autores${query({ q, limite: 20 })}`);
}
