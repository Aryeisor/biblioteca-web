'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { ErrorApi } from './errores';

function crearCliente() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 30_000,
                // Un 4xx no se arregla reintentando (permiso, no existe, datos inválidos).
                // Sí se reintenta ante red caída o un 5xx, hasta 2 veces.
                retry: (intentos, error) =>
                    !(error instanceof ErrorApi && error.status < 500) && intentos < 2,
            },
        },
    });
}

/**
 * TanStack Query para los datos con sesión (arquitectura-frontend.md, D5). Un cliente por pestaña:
 * se crea con useState para que no se comparta entre peticiones del servidor. Al cerrar sesión la
 * recarga completa lo descarta junto con su caché.
 */
export function ProveedorConsultas({ children }: { children: ReactNode }) {
    const [cliente] = useState(crearCliente);
    return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}
