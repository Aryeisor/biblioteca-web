'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSesion } from '@/shared/auth/sesion';
import { enlacesVisibles } from './enlaces-principales';

/** Navegación principal. Marca la página actual con aria-current (lo anuncia el lector de pantalla). */
export function NavPrincipal() {
    const { sesion } = useSesion();
    return <EnlacesNav ruta={usePathname()} conSesion={sesion.estado === 'autenticado'} />;
}

/** Sin `ruta` sirve de fallback de Suspense: mismos enlaces, ninguno marcado. */
export function EnlacesNav({ ruta, conSesion = false }: { ruta?: string; conSesion?: boolean }) {
    return (
        <nav aria-label="Principal">
            <ul className="flex gap-4">
                {enlacesVisibles(conSesion).map(({ href, etiqueta }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            aria-current={ruta === href ? 'page' : undefined}
                            className="text-foreground underline-offset-8 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline aria-[current=page]:decoration-highlight aria-[current=page]:decoration-2"
                        >
                            {etiqueta}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
