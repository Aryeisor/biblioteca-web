'use client';

import { Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useState } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { ResenaEntrada } from '@/shared/api/tipos';
import { useSesion } from '@/shared/auth/sesion';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { useHidratado } from '@/shared/lib/use-hidratado';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { useEliminarResena, useGuardarResena, useHaTenido, useMiResena } from '../queries';
import { FormularioResena } from './formulario-resena';

interface Props {
    libroId: number;
    /** Vacía la caché del servidor para que cambien la lista y el promedio (la pasa la página). */
    alCambiar: () => Promise<void>;
}

export function MiResena({ libroId, alCambiar }: Props) {
    const { sesion } = useSesion();
    const hidratado = useHidratado();

    if (!hidratado || sesion.estado === 'cargando') return <Esqueleto className="h-24 w-full" />;

    if (sesion.estado === 'anonimo') {
        const volverA = encodeURIComponent(`/libros/${libroId}#resenas`);
        return (
            <Aviso tipo="info" className="w-fit max-w-full">
                <Link
                    href={`/login?volverA=${volverA}`}
                    className="font-semibold text-inherit underline"
                >
                    Inicia sesión
                </Link>{' '}
                para escribir una reseña.
            </Aviso>
        );
    }

    return <ResenaPropia libroId={libroId} usuarioId={sesion.usuario.id} alCambiar={alCambiar} />;
}

function ResenaPropia({ libroId, usuarioId, alCambiar }: Props & { usuarioId: number }) {
    const router = useRouter();
    const mia = useMiResena(libroId, usuarioId);
    const haTenido = useHaTenido(libroId, usuarioId, mia.data === null);
    const guardar = useGuardarResena(libroId, usuarioId);
    const eliminar = useEliminarResena(libroId, usuarioId);
    const [exito, setExito] = useState<string | null>(null);

    // La página puede ocultarse (<Activity>) y volver: el aviso no debe reaparecer.
    useLayoutEffect(() => () => setExito(null), []);

    /** La API ya confirmó: si falla el refresco, la lista se pone al día al vencer la caché. */
    async function refrescar(mensaje: string) {
        setExito(mensaje);
        try {
            await alCambiar();
            router.refresh();
        } catch {
            // Nada que reportar: el cambio ya está hecho.
        }
    }

    async function alGuardar(datos: ResenaEntrada) {
        setExito(null);
        await guardar.mutateAsync(datos);
        await refrescar('Reseña guardada.');
    }

    if (mia.isPending || (mia.data === null && haTenido.isLoading)) {
        return <Esqueleto className="h-24 w-full" />;
    }

    if (mia.isError) {
        return (
            <div className="flex flex-col items-start gap-3">
                <Aviso tipo="error">No pudimos cargar tu reseña. {mensajeError(mia.error)}</Aviso>
                <Boton variante="secundario" onClick={() => void mia.refetch()}>
                    Reintentar
                </Boton>
            </div>
        );
    }

    const resena = mia.data;

    // Si la comprobación falla, se muestra el formulario: la API decide con su 403.
    if (resena === null && haTenido.data === false) {
        return (
            <Aviso tipo="info" className="w-fit max-w-full">
                Podrás escribir una reseña cuando hayas tenido este libro prestado.
            </Aviso>
        );
    }

    return (
        <div className="flex w-full flex-col gap-3">
            <h3 className="font-semibold">{resena ? 'Tu reseña' : 'Escribe tu reseña'}</h3>
            {exito ? <Aviso tipo="exito">{exito}</Aviso> : null}
            {/* key: al crear o borrar, el formulario empieza de cero. */}
            <FormularioResena
                key={resena?.id ?? 'nueva'}
                resena={resena}
                alGuardar={alGuardar}
                acciones={
                    resena ? (
                        <DialogoConfirmacion
                            disparador={
                                <Boton variante="secundario" className="text-danger-strong">
                                    <Trash2 aria-hidden className="size-4" />
                                    Borrar mi reseña
                                </Boton>
                            }
                            titulo="¿Borrar tu reseña?"
                            descripcion="Se quitan tu puntuación y tu comentario. No se puede deshacer."
                            textoConfirmar="Borrar reseña"
                            textoConfirmando="Borrando…"
                            alConfirmar={async () => {
                                await eliminar.mutateAsync(resena.id);
                                await refrescar('Reseña borrada.');
                            }}
                        />
                    ) : null
                }
            />
        </div>
    );
}
