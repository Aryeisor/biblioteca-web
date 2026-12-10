'use client';

import { LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useSesion } from '@/shared/auth/sesion';
import { useCerrarSesion } from '@/shared/auth/use-cerrar-sesion';
import { SelectorTema } from '@/shared/tema/selector-tema';
import { cn } from '@/shared/lib/cn';
import { Boton, estilosBoton } from './boton';
import { enlacesVisibles } from './enlaces-principales';
import { seccionesPara } from './secciones-panel';

const estilosEnlace =
    'flex min-h-11 items-center gap-2 rounded-md px-3 text-foreground hover:bg-muted aria-[current=page]:bg-secondary aria-[current=page]:font-semibold';

/**
 * Menú de pantallas pequeñas: un panel lateral (diálogo modal). Radix atrapa el foco dentro,
 * cierra con Escape y devuelve el foco al botón "Menú" (accesibilidad.md, sección 7).
 */
export function MenuMovil({ className }: { className?: string }) {
    const { sesion } = useSesion();
    const { saliendo, cerrar } = useCerrarSesion();
    const ruta = usePathname();

    return (
        <Dialog.Root>
            <Dialog.Trigger className={cn(estilosBoton({ variante: 'secundario' }), className)}>
                <Menu aria-hidden className="size-4" />
                Menú
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col gap-6 overflow-y-auto border-l border-border bg-background p-4 shadow-xl"
                >
                    <div className="flex items-center justify-between">
                        <Dialog.Title className="font-titulo text-xl font-semibold">
                            Menú
                        </Dialog.Title>
                        <Dialog.Close
                            className={estilosBoton({ variante: 'fantasma', tamano: 'icono' })}
                        >
                            <X aria-hidden className="size-5" />
                            <span className="sr-only">Cerrar menú</span>
                        </Dialog.Close>
                    </div>

                    <nav aria-label="Principal">
                        <ul className="flex flex-col gap-1">
                            {enlacesVisibles(sesion.estado === 'autenticado').map(
                                ({ href, etiqueta }) => (
                                    <li key={href}>
                                        {/* Dialog.Close cierra el panel al navegar. */}
                                        <Dialog.Close asChild>
                                            <Link
                                                href={href}
                                                aria-current={ruta === href ? 'page' : undefined}
                                                className={estilosEnlace}
                                            >
                                                {etiqueta}
                                            </Link>
                                        </Dialog.Close>
                                    </li>
                                ),
                            )}
                        </ul>
                    </nav>

                    <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
                        {sesion.estado === 'autenticado' ? (
                            <>
                                <p className="truncate px-3 text-sm text-muted-foreground">
                                    {sesion.usuario.nombre}
                                </p>
                                <Dialog.Close asChild>
                                    <Link
                                        href="/perfil"
                                        aria-current={ruta === '/perfil' ? 'page' : undefined}
                                        className={estilosEnlace}
                                    >
                                        <UserRound aria-hidden className="size-4" />
                                        Mi perfil
                                    </Link>
                                </Dialog.Close>
                                {seccionesPara(sesion.usuario.rol).length > 0 ? (
                                    <Dialog.Close asChild>
                                        <Link
                                            href="/panel"
                                            aria-current={
                                                ruta.startsWith('/panel') ? 'page' : undefined
                                            }
                                            className={estilosEnlace}
                                        >
                                            <LayoutDashboard aria-hidden className="size-4" />
                                            Panel de gestión
                                        </Link>
                                    </Dialog.Close>
                                ) : null}
                                <Boton
                                    variante="secundario"
                                    cargando={saliendo}
                                    onClick={() => void cerrar()}
                                >
                                    <LogOut aria-hidden className="size-4" />
                                    Cerrar sesión
                                </Boton>
                            </>
                        ) : sesion.estado === 'anonimo' ? (
                            <>
                                <div className="flex items-center justify-between px-3 pb-2">
                                    <span className="text-sm text-muted-foreground">Tema</span>
                                    <SelectorTema variante="iconos" />
                                </div>
                                <Dialog.Close asChild>
                                    <Link
                                        href="/login"
                                        className={estilosBoton({ variante: 'secundario' })}
                                    >
                                        Iniciar sesión
                                    </Link>
                                </Dialog.Close>
                                <Dialog.Close asChild>
                                    <Link
                                        href="/registro"
                                        className={estilosBoton({ variante: 'destacado' })}
                                    >
                                        Crear cuenta
                                    </Link>
                                </Dialog.Close>
                            </>
                        ) : null}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
