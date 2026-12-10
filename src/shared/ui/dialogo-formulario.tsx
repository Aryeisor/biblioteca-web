'use client';

import { X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { estilosBoton } from './boton';

interface Props {
    abierto: boolean;
    alCambiarAbierto: (abierto: boolean) => void;
    /** Botón que abre el diálogo (ya construido). Opcional si se abre desde otro lugar. */
    disparador?: ReactNode;
    titulo: string;
    descripcion?: string;
    /** Mientras se guarda no se puede cerrar (Escape, clic afuera ni la X). */
    bloqueado?: boolean;
    children: ReactNode;
}

/**
 * Marco común de los formularios en diálogo (crear y editar libros, autores...). Radix atrapa el
 * foco, cierra con Escape y devuelve el foco al botón que lo abrió (accesibilidad.md, sección 7).
 */
export function DialogoFormulario({
    abierto,
    alCambiarAbierto,
    disparador,
    titulo,
    descripcion,
    bloqueado = false,
    children,
}: Props) {
    return (
        <Dialog.Root
            open={abierto}
            onOpenChange={(siguiente) => {
                if (bloqueado && !siguiente) return;
                alCambiarAbierto(siguiente);
            }}
        >
            {disparador ? <Dialog.Trigger asChild>{disparador}</Dialog.Trigger> : null}
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
                <Dialog.Content
                    // Sin descripción, se le indica a Radix que no la hay (evita su aviso en consola).
                    {...(descripcion ? {} : { 'aria-describedby': undefined })}
                    className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-card p-6 text-card-foreground shadow-xl"
                >
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <Dialog.Title className="font-titulo text-xl font-semibold">
                                {titulo}
                            </Dialog.Title>
                            {descripcion ? (
                                <Dialog.Description className="mt-1 text-muted-foreground">
                                    {descripcion}
                                </Dialog.Description>
                            ) : null}
                        </div>
                        <Dialog.Close
                            className={estilosBoton({ variante: 'fantasma', tamano: 'icono' })}
                            disabled={bloqueado}
                        >
                            <X aria-hidden className="size-5" />
                            <span className="sr-only">Cerrar</span>
                        </Dialog.Close>
                    </div>
                    {children}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
