'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { puede } from '@/shared/auth/permisos';
import { useSesion } from '@/shared/auth/sesion';
import { useHidratado } from '@/shared/lib/use-hidratado';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { useMiResena, useModerarResena } from '../queries';
import { useAvisarModeracion } from './zona-moderacion';

interface Props {
    libroId: number;
    resenaId: number;
    autor: string;
    /** Vacía la caché del servidor para que cambien la lista y el promedio. */
    alCambiar: () => Promise<void>;
}

/** Moderación: solo para quien puede moderar y solo sobre reseñas ajenas. La API vuelve a validar. */
export function BorrarResenaAdmin({ libroId, resenaId, autor, alCambiar }: Props) {
    const { sesion } = useSesion();
    const hidratado = useHidratado();
    const router = useRouter();
    const usuario = sesion.estado === 'autenticado' ? sesion.usuario : null;
    const modera = hidratado && puede(usuario?.rol, 'moderar_resenas');
    // La lista pública no trae el id del autor: se sabe cuál es la mía por mi propia reseña.
    const mia = useMiResena(libroId, modera && usuario ? usuario.id : null);
    const borrar = useModerarResena();
    const avisar = useAvisarModeracion();

    // Sin saber cuál es la mía (cargando o con error) no se ofrece borrar: falla cerrada.
    if (!modera || mia.data === undefined || mia.data?.id === resenaId) return null;

    return (
        <DialogoConfirmacion
            disparador={
                <Boton
                    variante="secundario"
                    className="self-start text-danger-strong"
                    // Varias tarjetas tienen el mismo botón: el nombre dice de quién es.
                    aria-label={`Borrar reseña de ${autor}`}
                >
                    <Trash2 aria-hidden className="size-4" />
                    Borrar reseña
                </Boton>
            }
            titulo={`¿Borrar la reseña de ${autor}?`}
            descripcion="Se quitan su puntuación y su comentario. No se puede deshacer y queda registrado en la auditoría."
            textoConfirmar="Borrar reseña"
            textoConfirmando="Borrando…"
            alConfirmar={async () => {
                await borrar.mutateAsync(resenaId);
                avisar(`Borraste la reseña de ${autor}.`);
                try {
                    await alCambiar();
                    router.refresh();
                } catch {
                    // Ya está borrada: la lista se pone al día al vencer la caché.
                }
            }}
        />
    );
}
