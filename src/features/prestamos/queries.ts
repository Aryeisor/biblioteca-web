'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Prestamo } from '@/shared/api/tipos';
import { crearPrestamo, devolverPrestamo, listarPrestamos } from './api';

/**
 * Fábrica de claves: invalidar ['prestamos'] refresca cualquier lista de préstamos.
 * Contrato: features/resenas/queries.ts guarda su "¿ya tuve este libro?" bajo ['prestamos', …]
 * (sin importar esta feature) para que pedir un libro lo invalide.
 */
export const clavesPrestamos = {
    todos: ['prestamos'] as const,
    activosDe: (usuarioId: number) => ['prestamos', 'activos', usuarioId] as const,
    mios: (usuarioId: number, estado: EstadoFiltroPrestamos) =>
        ['prestamos', 'mios', usuarioId, estado] as const,
    vencidos: ['prestamos', 'vencidos'] as const,
};

export type EstadoFiltroPrestamos = 'activos' | 'vencidos' | 'todos';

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

/**
 * Préstamos del usuario con "Cargar más" (paginación por cursor: del más reciente al más antiguo,
 * sin total ni página anterior). Cambiar el filtro cambia la clave, así que el cursor se descarta.
 */
export function useMisPrestamos(usuarioId: number | null, estado: EstadoFiltroPrestamos) {
    return useInfiniteQuery({
        queryKey: clavesPrestamos.mios(usuarioId ?? 0, estado),
        queryFn: ({ pageParam }) =>
            listarPrestamos({
                usuarioId: usuarioId ?? 0,
                activos: estado === 'activos' ? 'true' : undefined,
                vencidos: estado === 'vencidos' ? 'true' : undefined,
                limite: 20,
                cursor: pageParam,
            }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (ultima) => ultima.paginacion.siguienteCursor ?? undefined,
        enabled: usuarioId !== null,
    });
}

/** Del que vence antes al que vence después. Las fechas ISO en UTC se ordenan como texto. */
export function porVencimiento(a: Prestamo, b: Prestamo): number {
    if (a.fecha_vencimiento === b.fecha_vencimiento) return 0;
    return a.fecha_vencimiento < b.fecha_vencimiento ? -1 : 1;
}

/**
 * La API entrega primero el préstamo más reciente, así que el más atrasado viene en la última página:
 * hay que leerlas todas antes de ordenar.
 * shortcut: una petición por cada 100 vencidos; con miles, el orden debe darlo la API.
 */
async function listarVencidos(): Promise<Prestamo[]> {
    const vencidos: Prestamo[] = [];
    let cursor: string | undefined;
    do {
        const pagina = await listarPrestamos({ vencidos: 'true', limite: 100, cursor });
        vencidos.push(...pagina.data);
        cursor = pagina.paginacion.siguienteCursor ?? undefined;
    } while (cursor);
    return vencidos.sort(porVencimiento);
}

/** Préstamos vencidos de todos los lectores (solo personal), del más atrasado al más reciente. */
export function useVencidos(habilitado: boolean) {
    return useQuery({
        queryKey: clavesPrestamos.vencidos,
        queryFn: listarVencidos,
        enabled: habilitado,
    });
}

/** Prestar a nombre de otra persona (mostrador). */
export function usePrestarA() {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: ({ libroId, usuarioId }: { libroId: number; usuarioId: number }) =>
            crearPrestamo({ libroId, usuarioId }),
        onSettled: () => {
            void cliente.invalidateQueries({ queryKey: clavesPrestamos.todos });
            void cliente.invalidateQueries({ queryKey: ['libros'] }); // el stock cambió
        },
    });
}

export function useDevolver() {
    const cliente = useQueryClient();
    return useMutation({
        mutationFn: (prestamoId: number) => devolverPrestamo(prestamoId),
        onSettled: () => {
            void cliente.invalidateQueries({ queryKey: clavesPrestamos.todos });
            void cliente.invalidateQueries({ queryKey: ['libros'] });
        },
    });
}
