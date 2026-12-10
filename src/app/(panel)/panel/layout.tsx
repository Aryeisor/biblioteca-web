import type { ReactNode } from 'react';
import { RedirigirSinSesion } from '@/shared/auth/requiere-sesion';
import { NavegacionPanel } from '@/shared/ui/navegacion-panel';

/**
 * Panel de gestión por rol: barra lateral con las secciones permitidas y el contenido. Siempre
 * renderiza a sus hijos (Next valida la navegación instantánea); cada página comprueba su permiso.
 */
export default function LayoutPanel({ children }: { children: ReactNode }) {
    return (
        <>
            <RedirigirSinSesion />
            <h1 className="mb-6 text-[2rem] font-semibold sm:text-[2.5rem]">Panel de gestión</h1>
            <div className="flex flex-col gap-6 md:flex-row md:gap-8">
                <NavegacionPanel />
                <div className="min-w-0 flex-1">{children}</div>
            </div>
        </>
    );
}
