'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { desmarcarFavorito, listarIdsFavoritos, marcarFavorito } from './api';

const clavesFavoritos = {
    todos: ['favoritos'] as const,
    ids: (usuarioId: number) => ['favoritos', 'ids', usuarioId] as const,
};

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
        onSettled: () => {
            // Solo tras el último cambio en curso: antes, la respuesta pisaría a los que faltan.
            if (cliente.isMutating({ mutationKey: clavesFavoritos.todos }) === 1) {
                void cliente.invalidateQueries({ queryKey: clavesFavoritos.todos });
            }
        },
    });
}
