'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PaginaLibros } from '@/shared/api/tipos';
import { desmarcarFavorito, listarFavoritos, listarIdsFavoritos, marcarFavorito } from './api';

const clavesFavoritos = {
    todos: ['favoritos'] as const,
    ids: (usuarioId: number) => ['favoritos', 'ids', usuarioId] as const,
    recientes: (usuarioId: number) => ['favoritos', 'recientes', usuarioId] as const,
    listas: (usuarioId: number) => ['favoritos', 'lista', usuarioId] as const,
    lista: (usuarioId: number, pagina: number) =>
        ['favoritos', 'lista', usuarioId, pagina] as const,
};

/**
 * La página "Favoritos". Se lee de nuevo cada vez que se entra (staleTime 0), pero no mientras se
 * está en ella (ni al volver a la ventana ni al recuperar la conexión): al quitar un corazón la
 * tarjeta se queda, y se puede volver a marcar.
 */
export function useMisFavoritos(usuarioId: number, pagina: number) {
    return useQuery({
        queryKey: clavesFavoritos.lista(usuarioId, pagina),
        queryFn: () => listarFavoritos(pagina),
        staleTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        // Al cambiar de página, la paginación no se desmonta y el teclado no pierde el foco.
        placeholderData: keepPreviousData,
    });
}

/**
 * Los últimos 3 (una línea de la rejilla), para el inicio. Con clave propia, fuera de `listas`: marcar un corazón del
 * catálogo no la relee, porque la fila está encima y movería la página bajo el mouse.
 */
export function useFavoritosRecientes(usuarioId: number) {
    return useQuery({
        queryKey: clavesFavoritos.recientes(usuarioId),
        queryFn: () => listarFavoritos(1, 3),
        staleTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

/** Cuántos tengo. Usa la misma petición que los corazones. */
export function useTotalFavoritos(usuarioId: number) {
    return useQuery({
        queryKey: clavesFavoritos.ids(usuarioId),
        queryFn: listarIdsFavoritos,
        select: (ids) => ids.length,
    });
}

/** ¿Es favorito este libro? undefined mientras no se sabe. */
export function useEsFavorito(libroId: number, usuarioId: number) {
    return useQuery({
        queryKey: clavesFavoritos.ids(usuarioId),
        queryFn: listarIdsFavoritos,
        // Todas las tarjetas comparten la petición, pero cada una solo se repinta si cambia SU valor.
        select: (ids) => ids.includes(libroId),
    });
}

function conCambio(ids: number[], libroId: number, marcar: boolean): number[] {
    const resto = ids.filter((id) => id !== libroId);
    return marcar ? [libroId, ...resto] : resto;
}

/**
 * Actualización optimista: el corazón cambia al instante y vuelve atrás si la API falla. Se permite
 * aquí porque es barato y reversible (no en préstamos, devoluciones ni rol).
 */
export function useCambiarFavorito(libroId: number, usuarioId: number) {
    const cliente = useQueryClient();
    const clave = clavesFavoritos.ids(usuarioId);

    const aplicar = (marcar: boolean) =>
        cliente.setQueryData<number[]>(clave, (ids) => ids && conCambio(ids, libroId, marcar));

    return useMutation({
        mutationKey: clavesFavoritos.todos,
        // En fila: con clics rápidos, la API recibe los cambios en el orden en que se hicieron.
        scope: { id: `favorito-${libroId}` },
        // Sin conexión debe fallar y deshacerse. Por defecto quedaría en pausa, con el corazón
        // marcado y sin aviso, y el cambio se perdería al recargar.
        networkMode: 'always',
        mutationFn: (marcar: boolean) =>
            marcar ? marcarFavorito(libroId) : desmarcarFavorito(libroId),
        onMutate: async (marcar) => {
            // Una lectura en curso traería la lista vieja y pisaría el cambio.
            await cliente.cancelQueries({ queryKey: clave });
            aplicar(marcar);
        },
        // Se deshace solo este libro: restaurar la lista entera borraría cambios de otras tarjetas.
        onError: (_error, marcar) => {
            aplicar(!marcar);
        },
        onSuccess: (_datos, marcar) => {
            if (!marcar) return; // al quitar, la tarjeta se queda
            // Una lista leída antes de guardarse este libro no lo tiene: se descarta. Con reset y no
            // con invalidate, porque invalidar no reinicia una primera lectura que sigue en curso.
            void cliente.resetQueries({
                queryKey: clavesFavoritos.listas(usuarioId),
                predicate: ({ state }) =>
                    !(state.data as PaginaLibros | undefined)?.data.some((l) => l.id === libroId),
            });
        },
        onSettled: () => {
            // Solo tras el último cambio en curso: antes, la respuesta pisaría a los que faltan.
            if (cliente.isMutating({ mutationKey: clavesFavoritos.todos }) === 1) {
                // Solo los ids: releer la lista quitaría la tarjeta (y el foco) de debajo del mouse.
                void cliente.invalidateQueries({ queryKey: clave });
            }
        },
    });
}
