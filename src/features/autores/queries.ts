'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { FiltrosBusqueda } from '@/shared/lib/filtros-busqueda';
import { actualizarAutor, crearAutor, eliminarAutor, listarAutoresCliente } from './api';

export const clavesAutores = {
    todos: ['autores'] as const,
    gestion: (f: FiltrosBusqueda) => ['autores', 'gestion', f] as const,
};

export function useAutoresGestion(filtros: FiltrosBusqueda, habilitado: boolean) {
    return useQuery({
        queryKey: clavesAutores.gestion(filtros),
        queryFn: () => listarAutoresCliente(filtros.q, filtros.pagina),
        placeholderData: keepPreviousData,
        enabled: habilitado,
    });
}

function useInvalidar() {
    const cliente = useQueryClient();
    return () => {
        void cliente.invalidateQueries({ queryKey: clavesAutores.todos });
        void cliente.invalidateQueries({ queryKey: ['libros'] }); // muestran el nombre del autor
    };
}

export function useGuardarAutor() {
    const invalidar = useInvalidar();
    return useMutation({
        mutationFn: ({ id, nombre }: { id: number | null; nombre: string }) =>
            id === null ? crearAutor(nombre) : actualizarAutor(id, nombre),
        onSettled: invalidar,
    });
}

export function useEliminarAutor() {
    const invalidar = useInvalidar();
    return useMutation({ mutationFn: (id: number) => eliminarAutor(id), onSettled: invalidar });
}
