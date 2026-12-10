'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { leerTema, suscribirseTema } from './selector-tema';
import { aplicarTema } from './tema';

/**
 * Montado una sola vez en el layout: con el tema "Sistema", la página sigue los cambios del
 * sistema operativo en vivo, aunque no haya ningún selector de tema en pantalla.
 */
export function SeguirTemaDelSistema() {
    const tema = useSyncExternalStore(suscribirseTema, leerTema, () => null);

    useEffect(() => {
        if (tema !== 'sistema') return;
        const consulta = window.matchMedia('(prefers-color-scheme: dark)');
        const alCambiar = () => aplicarTema('sistema');
        consulta.addEventListener('change', alCambiar);
        return () => consulta.removeEventListener('change', alCambiar);
    }, [tema]);

    return null;
}
