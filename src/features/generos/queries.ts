'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { actualizarGenero, crearGenero, eliminarGenero, listarGenerosGestion } from './api';

export const clavesGeneros = {
    /** Prefijo común: también alcanza las casillas del formulario de libro (libros/queries.ts). */
    todos: ['generos'] as const,
    gestion: ['generos', 'gestion'] as const,
};

export function useGenerosGestion(habilitado: boolean) {
    return useQuery({
        queryKey: clavesGeneros.gestion,
        queryFn: listarGenerosGestion,
        enabled: habilitado,
    });
}

function useInvalidar() {
    const cliente = useQueryClient();
    return () => {
        void cliente.invalidateQueries({ queryKey: clavesGeneros.todos });
        void cliente.invalidateQueries({ queryKey: ['libros'] }); // muestran los nombres de sus géneros
    };
}

export function useGuardarGenero() {
    const invalidar = useInvalidar();
    return useMutation({
        mutationFn: ({ id, nombre }: { id: number | null; nombre: string }) =>
            id === null ? crearGenero(nombre) : actualizarGenero(id, nombre),
        onSettled: invalidar,
    });
}

export function useEliminarGenero() {
    const invalidar = useInvalidar();
    return useMutation({ mutationFn: (id: number) => eliminarGenero(id), onSettled: invalidar });
}
