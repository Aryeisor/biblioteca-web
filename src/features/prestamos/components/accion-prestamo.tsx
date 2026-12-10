'use client';

import { BookMarked } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { useConfiguracion } from '@/shared/api/configuracion';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import { useSesion } from '@/shared/auth/sesion';
import { formatearFecha } from '@/shared/lib/fechas';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso, type TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { Pildora } from '@/shared/ui/pildora';
import { usePedirPrestamo, usePrestamosActivos } from '../queries';
import { InvitacionIniciarSesion } from './invitacion-iniciar-sesion';

interface Props {
    libroId: number;
    titulo: string;
    stock: number;
    /** Vacía la caché de libros del servidor tras prestar (la página pasa la Server Action). */
    alCambiarStock: () => Promise<void>;
}

/** Textos de ux-ui.md (sección 8). Se decide por code y operación, nunca por el texto de la API. */
function textoError(
    error: unknown,
    maximo: number | undefined,
): { tipo: TipoAviso; texto: string } {
    if (error instanceof ErrorApi && error.status === 409) {
        if (error.code === 'PRESTAMO_DUPLICADO')
            return { tipo: 'error', texto: 'Ya tienes este libro prestado.' };
        if (error.code === 'LIMITE_PRESTAMOS') {
            return {
                tipo: 'advertencia',
                texto: maximo
                    ? `Llegaste al máximo de ${maximo} préstamos. Devuelve uno para pedir otro.`
                    : 'Llegaste al máximo de préstamos. Devuelve uno para pedir otro.',
            };
        }
        // 409 sin code en POST /prestamos: sin stock.
        return { tipo: 'error', texto: 'Ya no quedan ejemplares disponibles.' };
    }
    return { tipo: 'error', texto: mensajeError(error) };
}

/**
 * La única parte del detalle que depende de quién mira: el resto de la página la renderiza el
 * servidor. La API sigue siendo la autoridad: aunque aquí se muestre el botón, puede responder 409.
 */
export function AccionPrestamo({ libroId, titulo, stock, alCambiarStock }: Props) {
    const { sesion } = useSesion();
    const router = useRouter();
    const usuarioId = sesion.estado === 'autenticado' ? sesion.usuario.id : null;
    const activos = usePrestamosActivos(usuarioId);
    const configuracion = useConfiguracion();
    const pedir = usePedirPrestamo();

    // La página puede quedar oculta (<Activity>) y volver: el aviso de la última acción no debe reaparecer.
    const { reset } = pedir;
    useLayoutEffect(() => () => reset(), [reset]);

    if (
        sesion.estado === 'cargando' ||
        (usuarioId !== null && (activos.isPending || configuracion.isPending))
    ) {
        return <Esqueleto className="h-11 w-48" />;
    }

    if (sesion.estado === 'anonimo') {
        if (stock === 0) return null;
        return <InvitacionIniciarSesion libroId={libroId} />;
    }

    if (activos.isError || configuracion.isError) {
        return (
            <div className="flex flex-col items-start gap-3">
                <Aviso tipo="error">
                    No pudimos comprobar tus préstamos.{' '}
                    {mensajeError(activos.error ?? configuracion.error)}
                </Aviso>
                <Boton
                    variante="secundario"
                    onClick={() => {
                        void activos.refetch();
                        void configuracion.refetch();
                    }}
                >
                    Reintentar
                </Boton>
            </div>
        );
    }

    const lista = activos.data?.data ?? [];
    const maximo = configuracion.data?.prestamos_max_activos;
    const prestamo = lista.find((p) => p.libro_id === libroId);

    // Éxito recién confirmado por el servidor.
    if (pedir.isSuccess) {
        return (
            <Aviso tipo="exito">
                Pediste «{titulo}». Devuélvelo antes del{' '}
                {formatearFecha(pedir.data.fecha_vencimiento)}.
            </Aviso>
        );
    }

    if (prestamo) {
        return (
            <div className="flex flex-col items-start gap-2">
                <Pildora tono="info" icono={BookMarked}>
                    Ya lo tienes
                </Pildora>
                <p className="text-muted-foreground">
                    Vence el {formatearFecha(prestamo.fecha_vencimiento)}.
                </p>
            </div>
        );
    }

    if (stock === 0) return null; // La píldora "Agotado" ya lo dice.

    if (maximo !== undefined && lista.length >= maximo) {
        return (
            <Aviso tipo="advertencia" className="max-w-md">
                Llegaste al máximo de {maximo} préstamos. Devuelve uno para pedir otro.{' '}
                <Link href="/mis-prestamos" className="font-semibold text-inherit underline">
                    Ver mis préstamos
                </Link>
            </Aviso>
        );
    }

    const error = pedir.isError ? textoError(pedir.error, maximo) : null;
    const restantes = maximo !== undefined ? maximo - lista.length : null;

    return (
        <div className="flex flex-col items-start gap-3">
            {error ? <Aviso tipo={error.tipo}>{error.texto}</Aviso> : null}
            <Boton
                cargando={pedir.isPending}
                onClick={() =>
                    pedir.mutate(libroId, {
                        // Con éxito o con 409, el stock cambió: primero se vacía la caché del servidor
                        // (router.refresh solo no basta: no invalida la caché de 'use cache') y luego
                        // se vuelve a pedir la página.
                        onSettled: async () => {
                            await alCambiarStock();
                            router.refresh();
                        },
                    })
                }
            >
                {pedir.isPending ? 'Pidiendo…' : 'Pedir prestado'}
            </Boton>
            {restantes !== null ? (
                <p className="text-sm text-muted-foreground">
                    Te {restantes === 1 ? 'queda' : 'quedan'}{' '}
                    {pluralizar(restantes, 'préstamo', 'préstamos')} de {maximo}.
                </p>
            ) : null}
        </div>
    );
}
