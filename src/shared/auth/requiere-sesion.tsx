'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSesion } from './sesion';

/**
 * Guardia de la interfaz para las páginas con sesión: sin sesión, lleva a iniciar sesión y vuelve
 * después. NO es seguridad: los datos los protege la API (401/403).
 *
 * No envuelve a la página: el layout la renderiza siempre (así Next puede validar la navegación
 * instantánea) y cada página muestra "Comprobando tu sesión…" mientras no hay usuario.
 */
export function RedirigirSinSesion() {
    const { sesion } = useSesion();
    const router = useRouter();
    const ruta = usePathname();

    useEffect(() => {
        if (sesion.estado === 'anonimo') {
            router.replace(`/login?volverA=${encodeURIComponent(ruta)}`);
        }
    }, [sesion.estado, router, ruta]);

    return null;
}

/** Usuario con sesión, o null mientras se comprueba (o si no hay sesión). */
export function useUsuarioActual() {
    const { sesion } = useSesion();
    return sesion.estado === 'autenticado' ? sesion.usuario : null;
}

export function ComprobandoSesion() {
    return (
        <p role="status" className="text-muted-foreground">
            Comprobando tu sesión…
        </p>
    );
}
