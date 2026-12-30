'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LibroEntrada } from '@/shared/api/tipos';
import type { FiltrosBusqueda } from '@/shared/lib/filtros-busqueda';
import {
    actualizarLibro,
    actualizarStock,
    crearLibro,
    eliminarLibro,
    guardarPortada,
    listarAutoresParaSelector,
    listarGenerosCliente,
    listarLibrosCliente,
    obtenerLibroCliente,
    quitarPortada,
} from './api';

export const clavesLibros = {
    todos: ['libros'] as const,
    disponibles: (q: string) => ['libros', 'disponibles', q] as const,
    gestion: (f: FiltrosBusqueda) => ['libros', 'gestion', f] as const,
    detalle: (id: number) => ['libros', 'detalle', id] as const,
};

export const clavesGeneros = { todos: ['generos'] as const };

/** Libros con ejemplares que coinciden con el texto (mostrador). */
export function useBuscarLibrosDisponibles(q: string) {
    return useQuery({
        queryKey: clavesLibros.disponibles(q),
        queryFn: () => listarLibrosCliente({ q, disponible: 'true', limite: 8 }),
        enabled: q.length > 0,
        placeholderData: keepPreviousData,
    });
}

export function useLibrosGestion(filtros: FiltrosBusqueda, habilitado: boolean) {
    return useQuery({
        queryKey: clavesLibros.gestion(filtros),
        queryFn: () =>
            listarLibrosCliente({ q: filtros.q || undefined, pagina: filtros.pagina, limite: 20 }),
        placeholderData: keepPreviousData,
        enabled: habilitado,
    });
}

/** Autores que coinciden con el texto (formulario de libro). */
export function useAutoresParaSelector(q: string) {
    return useQuery({
        queryKey: ['autores', 'selector', q],
        queryFn: () => listarAutoresParaSelector(q),
        enabled: q.length > 0,
        placeholderData: keepPreviousData,
    });
}

/**
 * El libro completo y al día, para los diálogos que lo editan (datos y ejemplares). La lista no trae `descripcion`: editar sobre
 * la fila la dejaría vacía y al guardar se borraría. Sin copia en caché (`gcTime: 0`) ni refetch
 * al volver a la ventana: el formulario siempre parte de un dato fresco y no cambia mientras se escribe.
 */
export function useLibroParaEditar(id: number | null) {
    return useQuery({
        queryKey: clavesLibros.detalle(id ?? 0),
        queryFn: () => obtenerLibroCliente(id ?? 0),
        enabled: id !== null,
        gcTime: 0,
        refetchOnWindowFocus: false,
    });
}

/** Géneros para las casillas del formulario. La clave la vacía también el panel de géneros. */
export function useGeneros() {
    return useQuery({
        queryKey: clavesGeneros.todos,
        queryFn: listarGenerosCliente,
    });
}

function useInvalidarLibros() {
    const cliente = useQueryClient();
    return () => {
        void cliente.invalidateQueries({ queryKey: clavesLibros.todos });
        void cliente.invalidateQueries({ queryKey: clavesGeneros.todos }); // cuentan sus libros
    };
}

export function useGuardarLibro() {
    const invalidar = useInvalidarLibros();
    return useMutation({
        mutationFn: ({ id, datos }: { id: number | null; datos: LibroEntrada }) =>
            id === null ? crearLibro(datos) : actualizarLibro(id, datos),
        onSettled: invalidar,
    });
}

export function useActualizarStock() {
    const invalidar = useInvalidarLibros();
    return useMutation({
        mutationFn: ({ id, stock }: { id: number; stock: number }) => actualizarStock(id, stock),
        onSettled: invalidar,
    });
}

export function useEliminarLibro() {
    const invalidar = useInvalidarLibros();
    return useMutation({ mutationFn: (id: number) => eliminarLibro(id), onSettled: invalidar });
}

/**
 * Poner, cambiar (con archivo) o quitar (null) la portada. Al cambiarla, la API borra la imagen
 * anterior: toda lista en caché que la muestre apunta a una dirección que ya no existe.
 */
export function useCambiarPortada() {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, archivo }: { id: number; archivo: File | null }) => {
            if (archivo) await guardarPortada(id, archivo);
            else await quitarPortada(id);
        },
        onSettled: () => {
            void cliente.invalidateQueries({ queryKey: clavesLibros.todos });
            void cliente.invalidateQueries({ queryKey: ['prestamos'] });
            void cliente.invalidateQueries({ queryKey: ['favoritos'] });
        },
    });
}
