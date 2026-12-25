'use client';

import { Heart } from 'lucide-react';
import Link from 'next/link';
import { useLayoutEffect } from 'react';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import { useSesion } from '@/shared/auth/sesion';
import { cn } from '@/shared/lib/cn';
import { useHidratado } from '@/shared/lib/use-hidratado';
import { Aviso } from '@/shared/ui/aviso';
import { Boton, estilosBoton } from '@/shared/ui/boton';
import { useCambiarFavorito, useEsFavorito } from '../queries';

interface Props {
    libroId: number;
    titulo: string;
}

const ESTILO = { variante: 'fantasma', tamano: 'icono' } as const;
// Bajo la portada, en la primera columna de la rejilla (tarjeta y detalle). Comparte la celda con el
// botón Compartir: cada uno se corre media anchura, así aparecer tarde (o no aparecer) no mueve al otro.
// z-10: por encima del enlace estirado de la tarjeta; si no, el clic abriría el libro.
const CLASES = 'relative z-10 col-start-1 row-start-2 -translate-x-1/2 justify-self-center';

/**
 * Solo el icono: el nombre va en aria-label y la ayuda al pasar el mouse en title. Mientras no se
 * sabe si es favorito no se muestra nada; quien lo coloca reserva su hueco (2.75rem).
 */
export function BotonFavorito(props: Props) {
    const { sesion } = useSesion();
    const hidratado = useHidratado();

    if (!hidratado || sesion.estado === 'cargando') return null;
    if (sesion.estado === 'anonimo') return <EnlaceIniciarSesion {...props} />;
    return <Corazon {...props} usuarioId={sesion.usuario.id} />;
}

function Icono({ marcado }: { marcado: boolean }) {
    return <Heart aria-hidden className={cn('size-6 text-primary', marcado && 'fill-current')} />;
}

function EnlaceIniciarSesion({ libroId, titulo }: Props) {
    return (
        <Link
            href={`/login?volverA=${encodeURIComponent(`/libros/${libroId}`)}`}
            // Hay uno por tarjeta: precargar el login veinte veces no aporta nada.
            prefetch={false}
            aria-label={`Favorito: inicia sesión para guardar «${titulo}»`}
            title="Inicia sesión para guardarlo en favoritos"
            className={cn(estilosBoton(ESTILO), CLASES)}
        >
            <Icono marcado={false} />
        </Link>
    );
}

function Corazon({ libroId, titulo, usuarioId }: Props & { usuarioId: number }) {
    const { data: esFavorito } = useEsFavorito(libroId, usuarioId);
    const cambiar = useCambiarFavorito(libroId, usuarioId);

    // La página puede ocultarse (<Activity>) y volver: el error no debe reaparecer.
    const { reset } = cambiar;
    useLayoutEffect(() => () => reset(), [reset]);

    // Sin saberlo (cargando o con error) no se muestra: un corazón vacío diría "no es favorito".
    if (esFavorito === undefined) return null;

    const enElLimite =
        cambiar.error instanceof ErrorApi && cambiar.error.code === 'LIMITE_FAVORITOS';

    return (
        <>
            <Boton
                {...ESTILO}
                className={CLASES}
                // El nombre no cambia; aria-pressed dice si está marcado.
                aria-pressed={esFavorito}
                aria-label={`Favorito: «${titulo}»`}
                title={esFavorito ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                onClick={() => cambiar.mutate(!esFavorito)}
            >
                <Icono marcado={esFavorito} />
            </Boton>
            {cambiar.isError ? (
                <Aviso
                    tipo={enElLimite ? 'advertencia' : 'error'}
                    className="relative z-10 col-span-full mt-2"
                >
                    {mensajeError(cambiar.error)}
                </Aviso>
            ) : null}
        </>
    );
}
