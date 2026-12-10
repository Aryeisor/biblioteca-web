'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSesion } from '@/shared/auth/sesion';
import { seccionesPara } from './secciones-panel';

/** Barra lateral del panel (mismo estilo que las pestañas de "Mi perfil"). */
export function NavegacionPanel() {
    const { sesion } = useSesion();
    const ruta = usePathname();
    const secciones = seccionesPara(sesion.estado === 'autenticado' ? sesion.usuario.rol : null);

    if (secciones.length === 0) return null;

    return (
        <nav aria-label="Secciones del panel" className="md:w-56 md:shrink-0">
            <ul className="grid grid-cols-2 gap-1 md:flex md:flex-col">
                {secciones.map(({ href, etiqueta, icono: Icono }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            aria-current={ruta.startsWith(href) ? 'page' : undefined}
                            className="flex min-h-11 items-center gap-2.5 rounded-md px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-foreground md:border-l-2 md:border-transparent md:aria-[current=page]:border-primary"
                        >
                            <Icono aria-hidden className="size-4 shrink-0" />
                            {etiqueta}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
