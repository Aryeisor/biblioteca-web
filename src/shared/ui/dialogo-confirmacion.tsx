'use client';

import { AlertDialog } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { mensajeError } from '@/shared/api/errores';
import { Aviso } from './aviso';
import { Boton, estilosBoton } from './boton';

interface Props {
    /** El botón que abre el diálogo (se pasa ya construido). */
    disparador: ReactNode;
    titulo: string;
    descripcion: ReactNode;
    textoConfirmar: string;
    textoConfirmando: string;
    /** Si falla, el diálogo queda abierto con el motivo (ux-ui.md, sección 7). */
    alConfirmar: () => Promise<void>;
    /** Traduce el error a texto; por defecto, el traductor común. */
    describirError?: (error: unknown) => string;
}

/**
 * Confirmación de acciones destructivas (ux-ui.md, sección 7): nombra lo que se pierde, el foco
 * empieza en "Cancelar" (la opción segura), Escape cierra y el botón de confirmar dice el verbo.
 * Radix AlertDialog atrapa el foco y anuncia el diálogo como "alertdialog".
 */
export function DialogoConfirmacion({
    disparador,
    titulo,
    descripcion,
    textoConfirmar,
    textoConfirmando,
    alConfirmar,
    describirError = mensajeError,
}: Props) {
    const [abierto, setAbierto] = useState(false);
    const [enCurso, setEnCurso] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function confirmar() {
        setEnCurso(true);
        setError(null);
        try {
            await alConfirmar();
            setAbierto(false);
        } catch (e) {
            setError(describirError(e));
        } finally {
            setEnCurso(false);
        }
    }

    return (
        <AlertDialog.Root
            open={abierto}
            onOpenChange={(siguiente) => {
                if (enCurso) return; // no se cierra a mitad de la acción
                setAbierto(siguiente);
                if (!siguiente) setError(null);
            }}
        >
            <AlertDialog.Trigger asChild>{disparador}</AlertDialog.Trigger>
            <AlertDialog.Portal>
                <AlertDialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
                <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-xl">
                    <AlertDialog.Title className="font-titulo text-xl font-semibold">
                        {titulo}
                    </AlertDialog.Title>
                    <AlertDialog.Description className="text-muted-foreground">
                        {descripcion}
                    </AlertDialog.Description>
                    {error ? <Aviso tipo="error">{error}</Aviso> : null}
                    <div className="flex flex-wrap justify-end gap-2">
                        {/* Primero en el DOM: recibe el foco al abrir. */}
                        <AlertDialog.Cancel className={estilosBoton({ variante: 'secundario' })}>
                            Cancelar
                        </AlertDialog.Cancel>
                        <Boton
                            variante="destructivo"
                            cargando={enCurso}
                            onClick={() => void confirmar()}
                        >
                            {enCurso ? textoConfirmando : textoConfirmar}
                        </Boton>
                    </div>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}
