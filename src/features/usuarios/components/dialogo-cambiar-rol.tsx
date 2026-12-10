'use client';

import { Dialog } from 'radix-ui';
import { useId, useState } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Rol, Usuario } from '@/shared/api/tipos';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { Selector } from '@/shared/forms/selector';
import { Aviso } from '@/shared/ui/aviso';
import { Boton, estilosBoton } from '@/shared/ui/boton';
import { useCambiarRol } from '../queries';

const OPCIONES = (['lector', 'bibliotecario', 'admin'] as const).map((rol) => ({
    valor: rol,
    etiqueta: ETIQUETA_ROL[rol],
}));

/** ux-ui.md, sección 7: "{Nombre} pasará de {rol} a {rol nuevo}", con el aviso del retraso. */
export function DialogoCambiarRol({
    usuario,
    alTerminar,
}: {
    usuario: Usuario;
    alTerminar: (texto: string) => void;
}) {
    const [abierto, setAbierto] = useState(false);
    const [rol, setRol] = useState<Rol>(usuario.rol);
    const cambiar = useCambiarRol();
    const id = useId();

    async function confirmar() {
        // Mismo rol: no hay nada que cambiar (evita una petición y un registro inútil en la auditoría).
        if (rol === usuario.rol) {
            setAbierto(false);
            return;
        }
        try {
            const actualizado = await cambiar.mutateAsync({ id: usuario.id, rol });
            setAbierto(false);
            alTerminar(`${actualizado.nombre} ahora es ${ETIQUETA_ROL[actualizado.rol]}.`);
        } catch {
            // El error se muestra dentro del diálogo (cambiar.error).
        }
    }

    return (
        <Dialog.Root
            open={abierto}
            onOpenChange={(siguiente) => {
                if (cambiar.isPending) return;
                setAbierto(siguiente);
                if (siguiente) {
                    setRol(usuario.rol);
                    cambiar.reset();
                }
            }}
        >
            <Dialog.Trigger className={estilosBoton({ variante: 'secundario' })}>
                Cambiar rol
                <span className="sr-only"> de {usuario.nombre}</span>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
                <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-xl">
                    <Dialog.Title className="font-titulo text-xl font-semibold">
                        Cambiar el rol de {usuario.nombre}
                    </Dialog.Title>
                    <Dialog.Description className="text-muted-foreground">
                        Ahora es {ETIQUETA_ROL[usuario.rol]}. Elige su nuevo rol.
                    </Dialog.Description>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={`${id}-rol`} className="font-medium">
                            Rol
                        </label>
                        <Selector
                            id={`${id}-rol`}
                            valor={rol}
                            opciones={OPCIONES}
                            alCambiar={(v) => setRol(v as Rol)}
                        />
                    </div>

                    {rol !== usuario.rol ? (
                        <p className="text-sm text-muted-foreground">
                            {usuario.nombre} pasará de {ETIQUETA_ROL[usuario.rol]} a{' '}
                            {ETIQUETA_ROL[rol]}. Los permisos nuevos se aplican por completo en unos
                            minutos como máximo.
                        </p>
                    ) : null}

                    {cambiar.isError ? (
                        <Aviso tipo="error">{mensajeError(cambiar.error)}</Aviso>
                    ) : null}

                    <div className="flex flex-wrap justify-end gap-2">
                        <Dialog.Close className={estilosBoton({ variante: 'secundario' })}>
                            Cancelar
                        </Dialog.Close>
                        <Boton cargando={cambiar.isPending} onClick={() => void confirmar()}>
                            {cambiar.isPending ? 'Cambiando…' : 'Cambiar rol'}
                        </Boton>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
