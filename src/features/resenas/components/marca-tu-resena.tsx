'use client';

import { UserRound } from 'lucide-react';
import { useSesion } from '@/shared/auth/sesion';
import { useHidratado } from '@/shared/lib/use-hidratado';
import { Pildora } from '@/shared/ui/pildora';
import { useMiResena } from '../queries';

/** "Tu reseña" en la tarjeta pública si es la mía. Usa la misma consulta que MiResena (sin pedir más). */
export function MarcaTuResena({ libroId, resenaId }: { libroId: number; resenaId: number }) {
    const { sesion } = useSesion();
    const usuarioId = sesion.estado === 'autenticado' ? sesion.usuario.id : null;
    const mia = useMiResena(libroId, usuarioId);
    const hidratado = useHidratado();

    if (!hidratado || mia.data?.id !== resenaId) return null;
    return (
        <Pildora tono="info" icono={UserRound} className="self-start">
            Tu reseña
        </Pildora>
    );
}
