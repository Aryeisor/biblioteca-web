import type { ReactNode } from 'react';
import { RedirigirSinSesion } from '@/shared/auth/requiere-sesion';

/** Páginas con sesión: /perfil (y en F4, /mis-prestamos). */
export default function LayoutCuenta({ children }: { children: ReactNode }) {
    return (
        <>
            <RedirigirSinSesion />
            {children}
        </>
    );
}
