'use client';

import { useQuery } from '@tanstack/react-query';
import { pedir } from '@/shared/api/cliente';
import type { Configuracion } from '@/shared/api/tipos';

/** Política de préstamos (GET /config): la usan varias features, por eso vive en shared. Solo cambia al reiniciar la API: se pide una vez. */
export function useConfiguracion() {
    return useQuery({
        queryKey: ['configuracion'],
        queryFn: () => pedir<Configuracion>('/config'),
        staleTime: Infinity,
    });
}
