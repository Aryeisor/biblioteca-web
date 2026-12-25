import type { ReactNode } from 'react';
import { RedirigirSinSesion } from '@/shared/auth/requiere-sesion';

/** Páginas con sesión: /perfil, /mis-prestamos y /favoritos. */
export default function LayoutCuenta({ children }: { children: ReactNode }) {
    return (
        <>
            <RedirigirSinSesion />
            {children}
        </>
    );
}
