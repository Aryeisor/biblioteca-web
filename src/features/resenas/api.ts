import { pedir } from '@/shared/api/cliente';
import { ErrorApi } from '@/shared/api/errores';
import { query } from '@/shared/api/nucleo';
import type { PaginaPrestamos, Resena, ResenaEntrada } from '@/shared/api/tipos';

/** Mi reseña, o null si aún no la escribí. Cualquier otro 404 (el libro no existe) es un error. */
export async function obtenerMiResena(libroId: number): Promise<Resena | null> {
    try {
        return await pedir<Resena>(`/libros/${libroId}/resena`);
    } catch (error) {
        if (error instanceof ErrorApi && error.code === 'RESENA_NO_ENCONTRADA') return null;
        throw error;
    }
}

export function guardarMiResena(libroId: number, datos: ResenaEntrada): Promise<Resena> {
    return pedir<Resena>(`/libros/${libroId}/resena`, {
        method: 'PUT',
        body: JSON.stringify(datos),
    });
}

export function eliminarResena(id: number): Promise<void> {
    return pedir<void>(`/resenas/${id}`, { method: 'DELETE' });
}

/**
 * ¿Tuve este libro alguna vez (devuelto o no)? usuarioId va SIEMPRE: sin él, al personal la API
 * le devuelve los préstamos de todos.
 */
export async function haTenidoElLibro(libroId: number, usuarioId: number): Promise<boolean> {
    const pagina = await pedir<PaginaPrestamos>(
        `/prestamos${query({ libroId, usuarioId, limite: 1 })}`,
    );
    return pagina.data.length > 0;
}
