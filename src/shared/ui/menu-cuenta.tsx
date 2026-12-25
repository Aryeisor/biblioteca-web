'use client';

import { ChevronDown, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import type { Usuario } from '@/shared/api/tipos';
import { useCerrarSesion } from '@/shared/auth/use-cerrar-sesion';
import { iniciales } from '@/shared/lib/iniciales';
import { estilosBoton } from './boton';
import { seccionesPara } from './secciones-panel';

const estilosItem =
    'flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-3 text-card-foreground outline-none data-highlighted:bg-muted';

/**
 * Menú de cuenta (escritorio). Radix resuelve lo difícil de accesibilidad: flechas para moverse,
 * Escape para cerrar, foco que vuelve al botón y los roles ARIA de menú.
 */
export function MenuCuenta({ usuario }: { usuario: Usuario }) {
    const { saliendo, cerrar } = useCerrarSesion();

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger className={estilosBoton({ variante: 'secundario' })}>
                <span className="max-w-28 truncate lg:max-w-40">{usuario.nombre}</span>
                <ChevronDown aria-hidden className="size-4" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-50 min-w-52 rounded-md border border-border bg-card p-1 shadow-lg"
                >
                    <DropdownMenu.Label className="flex items-center gap-3 px-3 py-2">
                        <span
                            aria-hidden
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-sm font-semibold text-avatar-foreground"
                        >
                            {iniciales(usuario.nombre)}
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate font-semibold">{usuario.nombre}</span>
                            <span className="block truncate text-sm text-muted-foreground">
                                {usuario.email}
                            </span>
                        </span>
                    </DropdownMenu.Label>
                    <DropdownMenu.Separator className="my-1 h-px bg-border" />
                    <DropdownMenu.Item asChild className={estilosItem}>
                        <Link href="/perfil">
                            <UserRound aria-hidden className="size-4" />
                            Mi perfil
                        </Link>
                    </DropdownMenu.Item>
                    {/* Solo para quien tiene alguna sección del panel (bibliotecario, administrador). */}
                    {seccionesPara(usuario.rol).length > 0 ? (
                        <DropdownMenu.Item asChild className={estilosItem}>
                            <Link href="/panel">
                                <LayoutDashboard aria-hidden className="size-4" />
                                Panel de gestión
                            </Link>
                        </DropdownMenu.Item>
                    ) : null}
                    <DropdownMenu.Separator className="my-1 h-px bg-border" />
                    <DropdownMenu.Item
                        className={estilosItem}
                        disabled={saliendo}
                        onSelect={() => void cerrar()}
                    >
                        <LogOut aria-hidden className="size-4" />
                        {saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
