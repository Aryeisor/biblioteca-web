'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import type { AccionAuditoria } from '@/shared/api/tipos';
import { listarAuditoria } from './api';

export interface FiltrosAuditoria {
    accion: AccionAuditoria | null;
    actorId: number | null;
}

/** Del más reciente al más antiguo, con "Cargar más" por cursor. */
export function useAuditoria(filtros: FiltrosAuditoria, habilitado: boolean) {
    return useInfiniteQuery({
        queryKey: ['auditoria', filtros],
        queryFn: ({ pageParam }) =>
            listarAuditoria({
                accion: filtros.accion ?? undefined,
                actorId: filtros.actorId ?? undefined,
                limite: 50,
                cursor: pageParam,
            }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (ultima) => ultima.paginacion.siguienteCursor ?? undefined,
        enabled: habilitado,
    });
}
