'use client';

import Link from 'next/link';
import { mensajeError } from '@/shared/api/errores';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { usePermiso } from '@/shared/auth/use-permiso';
import { formatearFecha } from '@/shared/lib/fechas';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { PortadaLibro } from '@/shared/ui/portada-libro';
import { SinAcceso } from '@/shared/ui/sin-acceso';
import { useVencidos } from '../queries';
import { useRecibirDevolucion } from '../use-recibir-devolucion';

/** Lo que nadie ha devuelto a tiempo, de cualquier lector, con el más atrasado primero. */
export function PrestamosVencidos({ alCambiarStock }: { alCambiarStock: () => Promise<void> }) {
    const permiso = usePermiso('ver_todos_los_prestamos');
    const vencidos = useVencidos(permiso.estado === 'permitido');
    const { aviso, devolviendo, titulo, recibir } = useRecibirDevolucion(alCambiarStock);

    if (permiso.estado === 'cargando') return <ComprobandoSesion />;
    if (permiso.estado === 'denegado') return <SinAcceso />;

    return (
        <section aria-labelledby="titulo-vencidos" className="flex flex-col gap-6">
            <div>
                <h2
                    ref={titulo}
                    tabIndex={-1}
                    id="titulo-vencidos"
                    className="text-2xl font-semibold"
                >
                    Préstamos vencidos
                </h2>
                <p className="text-muted-foreground">
                    Del más atrasado al más reciente. Abre a la persona para ver su correo.
                </p>
            </div>

            {/* Fijo arriba: la lista puede ser larga y el resultado debe verse desde cualquier fila. */}
            {aviso ? (
                <Aviso tipo={aviso.tipo} className="sticky top-4 z-10">
                    {aviso.texto}
                </Aviso>
            ) : null}

            {vencidos.isPending ? (
                <div role="status" className="flex flex-col gap-2">
                    <span className="sr-only">Cargando préstamos vencidos</span>
                    <Esqueleto className="h-24 w-full" />
                    <Esqueleto className="h-24 w-full" />
                </div>
            ) : vencidos.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar los préstamos vencidos. {mensajeError(vencidos.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void vencidos.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : vencidos.data.length === 0 ? (
                <EstadoVacio titulo="Nadie tiene préstamos vencidos">Todo al día.</EstadoVacio>
            ) : (
                <>
                    <p>
                        {pluralizar(vencidos.data.length, 'préstamo vencido', 'préstamos vencidos')}
                    </p>
                    <ul aria-label="Préstamos vencidos" className="flex flex-col gap-2">
                        {vencidos.data.map((prestamo) => {
                            const enCurso = devolviendo.includes(prestamo.id);
                            return (
                                <li
                                    key={prestamo.id}
                                    tabIndex={-1}
                                    // El margen deja sitio al aviso fijo: no tapa la fila con el foco.
                                    className="flex scroll-mt-24 flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground"
                                >
                                    <PortadaLibro
                                        id={prestamo.libro_id}
                                        titulo={prestamo.libro}
                                        portada={prestamo.portada}
                                        className="w-12 shrink-0 text-lg"
                                    />
                                    <div className="min-w-0 flex-1 basis-40">
                                        <p className="line-clamp-2 font-semibold wrap-anywhere">
                                            {prestamo.libro}
                                        </p>
                                        {/* Sin la píldora «Vencido»: aquí lo están todos. */}
                                        <p className="text-sm">
                                            Venció el {formatearFecha(prestamo.fecha_vencimiento)}
                                        </p>
                                        <Link
                                            href={`/panel/mostrador?usuario=${prestamo.usuario_id}`}
                                            // 44 px para el dedo; el margen negativo evita que la fila crezca.
                                            className="-my-2 inline-flex min-h-11 items-center text-sm wrap-anywhere"
                                        >
                                            <span className="sr-only">Atender a</span>{' '}
                                            {prestamo.usuario}
                                        </Link>
                                    </div>
                                    <Boton
                                        variante="secundario"
                                        className="shrink-0"
                                        cargando={enCurso}
                                        onClick={(evento) =>
                                            void recibir(prestamo, evento.currentTarget)
                                        }
                                    >
                                        {enCurso ? 'Devolviendo…' : 'Devolver'}{' '}
                                        <span className="sr-only">
                                            «{prestamo.libro}» de {prestamo.usuario}
                                        </span>
                                    </Boton>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </section>
    );
}
