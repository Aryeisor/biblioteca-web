import Link from 'next/link';
import { SelectorTema } from '@/shared/tema/selector-tema';
import { AccionesCuenta } from './acciones-cuenta';
import { NavPrincipal } from './nav-principal';

export function Encabezado() {
    return (
        <header className="border-b border-border">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
                <Link href="/" className="font-titulo text-xl font-semibold text-foreground">
                    Nexo Literario
                </Link>
                <div className="flex flex-wrap items-center gap-4">
                    <NavPrincipal />
                    <SelectorTema />
                    <AccionesCuenta />
                </div>
            </div>
        </header>
    );
}
