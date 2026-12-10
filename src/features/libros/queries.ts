'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listarLibrosCliente } from './api';

export const clavesLibros = {
    todos: ['libros'] as const,
    disponibles: (q: string) => ['libros', 'disponibles', q] as const,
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
