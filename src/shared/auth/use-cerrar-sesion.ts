'use client';

import { useState } from 'react';
import { recargarSinSesion } from './recargar-sin-sesion';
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
            recargarSinSesion();
        }
    }

    return { saliendo, cerrar };
}
