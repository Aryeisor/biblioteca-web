'use client';

import { useState } from 'react';
import { useSesion } from './sesion';

/** Cerrar sesión, compartido por el menú de cuenta y el menú móvil. */
export function useCerrarSesion() {
    const { salir } = useSesion();
    const [saliendo, setSaliendo] = useState(false);

    async function cerrar() {
        setSaliendo(true);
        try {
            await salir();
        } finally {
            // Recarga completa: borra TODO lo que quedó en memoria del usuario (formularios ocultos
            // por <Activity>, caché de datos, el token). Lo recomienda la guía "Preserving UI state".
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- router.push no borra la memoria
            window.location.assign('/');
        }
    }

    return { saliendo, cerrar };
}
