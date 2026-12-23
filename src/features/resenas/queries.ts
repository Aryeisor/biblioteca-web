'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorApi } from '@/shared/api/errores';
import type { ResenaEntrada } from '@/shared/api/tipos';
import { eliminarResena, guardarMiResena, haTenidoElLibro, obtenerMiResena } from './api';

const claveMia = (libroId: number, usuarioId: number) =>
    ['resenas', 'mia', libroId, usuarioId] as const;

export function useMiResena(libroId: number, usuarioId: number | null) {
    return useQuery({
        queryKey: claveMia(libroId, usuarioId ?? 0),
        queryFn: () => obtenerMiResena(libroId),
        enabled: usuarioId !== null,
        // El formulario parte de este dato: no debe cambiar mientras se escribe.
        refetchOnWindowFocus: false,
    });
}

export function useHaTenido(libroId: number, usuarioId: number | null, habilitado: boolean) {
    return useQuery({
        // Contrato con prestamos/queries.ts (clavesPrestamos.todos): la clave empieza por
        // 'prestamos' para que usePedirPrestamo la invalide y el formulario aparezca solo.
        queryKey: ['prestamos', 'historial', usuarioId, libroId],
        queryFn: () => haTenidoElLibro(libroId, usuarioId ?? 0),
        enabled: habilitado && usuarioId !== null,
    });
}

// Sin actualización optimista: la caché se actualiza con lo que confirmó el servidor.
export function useGuardarResena(libroId: number, usuarioId: number) {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: (datos: ResenaEntrada) => guardarMiResena(libroId, datos),
        onSuccess: (resena) => cliente.setQueryData(claveMia(libroId, usuarioId), resena),
    });
}

export function useEliminarResena(libroId: number, usuarioId: number) {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: eliminarResena,
        onSuccess: () => cliente.setQueryData(claveMia(libroId, usuarioId), null),
    });
}

/** Borrar una reseña ajena. Un 404 significa que ya no está: el resultado es el que se quería. */
export function useModerarResena() {
    return useMutation({
        mutationFn: async (id: number) => {
            try {
                await eliminarResena(id);
            } catch (error) {
                if (!(error instanceof ErrorApi && error.status === 404)) throw error;
            }
        },
    });
}
