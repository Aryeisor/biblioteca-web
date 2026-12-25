import { connection } from 'next/server';
import type { ReactNode } from 'react';
import type { Libro } from '@/shared/api/tipos';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { listarLibros } from '../api.servidor';
import { ListaLibros } from './lista-libros';

/** Tres líneas en escritorio. Sin paginación: son las novedades, no otro catálogo. */
const MAXIMO_RECIENTES = 9;

/**
 * Los últimos libros agregados, del más nuevo al más antiguo. Usa listarLibros (caché de segundos)
 * y no listarRecientes (de minutos), porque estas tarjetas sí muestran la disponibilidad.
 */
export async function LibrosRecientes({ accion }: { accion: (libro: Libro) => ReactNode }) {
    await connection(); // al compilar no hay API (ver FiltrosConGeneros)
    const { data: libros } = await listarLibros({
        ordenar: 'id',
        direccion: 'desc',
        limite: MAXIMO_RECIENTES,
    });

    if (libros.length === 0) {
        return <EstadoVacio titulo="Aún no hay libros en el catálogo">Vuelve pronto.</EstadoVacio>;
    }
    return <ListaLibros libros={libros} accion={accion} />;
}
