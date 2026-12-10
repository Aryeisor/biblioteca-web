'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { crearPrestamo, listarPrestamos } from './api';

/** Fábrica de claves: invalidar ['prestamos'] refresca cualquier lista de préstamos. */
export const clavesPrestamos = {
    todos: ['prestamos'] as const,
    activosDe: (usuarioId: number) => ['prestamos', 'activos', usuarioId] as const,
};

/**
 * Préstamos sin devolver de un usuario. El personal debe enviar su propio usuarioId (sin él,
 * la API le devuelve los de todos). Con 100 caben todos: el máximo configurable es 100.
 */
export function usePrestamosActivos(usuarioId: number | null) {
    return useQuery({
        queryKey: clavesPrestamos.activosDe(usuarioId ?? 0),
        queryFn: () => listarPrestamos({ activos: 'true', usuarioId: usuarioId ?? 0, limite: 100 }),
        enabled: usuarioId !== null,
    });
}

export function usePedirPrestamo() {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: (libroId: number) => crearPrestamo({ libroId }),
        // Sin actualización optimista (ux-ui.md): se refresca con lo que confirmó el servidor.
        // También tras un error: un 409 significa que los datos que se mostraban estaban viejos.
        onSettled: () => cliente.invalidateQueries({ queryKey: clavesPrestamos.todos }),
    });
}
