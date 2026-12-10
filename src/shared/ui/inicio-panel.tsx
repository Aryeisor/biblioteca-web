'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { useSesion } from '@/shared/auth/sesion';
import { seccionesPara } from './secciones-panel';
import { SinAcceso } from './sin-acceso';

/** Portada del panel: las secciones que el rol puede usar, como tarjetas. */
export function InicioPanel() {
    const { sesion } = useSesion();
    if (sesion.estado !== 'autenticado') return <ComprobandoSesion />;

    const secciones = seccionesPara(sesion.usuario.rol);
    if (secciones.length === 0) return <SinAcceso />;

    return (
        <div className="flex flex-col gap-4">
            <p className="text-muted-foreground">
                Entraste como {ETIQUETA_ROL[sesion.usuario.rol]}. Elige qué quieres hacer.
            </p>
            <ul className="grid auto-rows-fr gap-4 sm:grid-cols-2">
                {secciones.map(({ href, etiqueta, descripcion, icono: Icono }) => (
                    <li key={href} className="h-full">
                        <article className="relative flex h-full items-center gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground transition-colors duration-150 hover:border-border-strong has-[a:focus-visible]:border-ring">
                            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                                <Icono aria-hidden className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="text-lg font-semibold">
                                    <Link
                                        href={href}
                                        className="text-card-foreground after:absolute after:inset-0 after:rounded-lg focus-visible:shadow-none"
                                    >
                                        {etiqueta}
                                    </Link>
                                </h2>
                                <p className="text-sm text-muted-foreground">{descripcion}</p>
                            </div>
                            <ArrowRight
                                aria-hidden
                                className="size-5 shrink-0 text-muted-foreground"
                            />
                        </article>
                    </li>
                ))}
            </ul>
        </div>
    );
}
