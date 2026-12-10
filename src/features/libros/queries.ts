'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LibroEntrada } from '@/shared/api/tipos';
import type { FiltrosBusqueda } from '@/shared/lib/filtros-busqueda';
import {
    actualizarLibro,
    actualizarStock,
    crearLibro,
    eliminarLibro,
    listarAutoresParaSelector,
    listarLibrosCliente,
} from './api';

export const clavesLibros = {
    todos: ['libros'] as const,
    disponibles: (q: string) => ['libros', 'disponibles', q] as const,
    gestion: (f: FiltrosBusqueda) => ['libros', 'gestion', f] as const,
};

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

export function useAutoresParaSelector(habilitado: boolean) {
    return useQuery({
        queryKey: ['autores', 'selector'],
        queryFn: listarAutoresParaSelector,
        enabled: habilitado,
        staleTime: 60_000,
    });
}

function useInvalidarLibros() {
    const cliente = useQueryClient();
    return () => void cliente.invalidateQueries({ queryKey: clavesLibros.todos });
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
