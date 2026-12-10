import Link from 'next/link';
import { Suspense } from 'react';
import { AccionesCuenta } from './acciones-cuenta';
import { MenuMovil } from './menu-movil';
import { EnlacesNav, NavPrincipal } from './nav-principal';

export function Encabezado() {
    return (
        <header className="border-b border-border">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                <Link href="/" className="font-titulo text-xl font-semibold text-foreground">
                    Nexo Literario
                </Link>
                {/* Escritorio: navegación y cuenta a la vista. Móvil: todo dentro de "Menú". */}
                <div className="hidden items-center gap-6 md:flex">
                    {/* usePathname() es dato de la petición en rutas como /libros/[id]. */}
                    <Suspense fallback={<EnlacesNav />}>
                        <NavPrincipal />
                    </Suspense>
                    <AccionesCuenta />
                </div>
                <Suspense>
                    <MenuMovil className="md:hidden" />
                </Suspense>
            </div>
        </header>
    );
}
