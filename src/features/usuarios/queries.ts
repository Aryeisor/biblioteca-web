'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Rol } from '@/shared/api/tipos';
import { cambiarRol, eliminarUsuario, listarUsuarios, obtenerUsuario } from './api';
import { LIMITE_USUARIOS, type FiltrosUsuarios } from './filtros';

export const clavesUsuarios = {
    todos: ['usuarios'] as const,
    lista: (f: FiltrosUsuarios) => ['usuarios', 'lista', f] as const,
    busqueda: (q: string) => ['usuarios', 'busqueda', q] as const,
    uno: (id: number) => ['usuarios', 'uno', id] as const,
};

/** Búsqueda rápida del mostrador: solo con texto, 8 resultados. */
export function useBuscarUsuarios(q: string) {
    return useQuery({
        queryKey: clavesUsuarios.busqueda(q),
        queryFn: () => listarUsuarios({ q, limite: 8 }),
        enabled: q.length > 0,
        placeholderData: keepPreviousData,
    });
}

export function useUsuario(id: number | null) {
    return useQuery({
        queryKey: clavesUsuarios.uno(id ?? 0),
        queryFn: () => obtenerUsuario(id ?? 0),
        enabled: id !== null,
    });
}

export function useUsuarios(filtros: FiltrosUsuarios, habilitado: boolean) {
    return useQuery({
        queryKey: clavesUsuarios.lista(filtros),
        queryFn: () =>
            listarUsuarios({
                q: filtros.q || undefined,
                rol: filtros.rol ?? undefined,
                pagina: filtros.pagina,
                limite: LIMITE_USUARIOS,
            }),
        // Al cambiar de página o filtro se sigue mostrando la lista anterior hasta que llega la nueva.
        placeholderData: keepPreviousData,
        enabled: habilitado,
    });
}

export function useCambiarRol() {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: ({ id, rol }: { id: number; rol: Rol }) => cambiarRol(id, rol),
        onSettled: () => cliente.invalidateQueries({ queryKey: clavesUsuarios.todos }),
    });
}

export function useEliminarUsuario() {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => eliminarUsuario(id),
        onSettled: () => cliente.invalidateQueries({ queryKey: clavesUsuarios.todos }),
    });
}
