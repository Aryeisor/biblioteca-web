'use client';

import { useConfiguracion } from '@/shared/api/configuracion';
import { mensajeError } from '@/shared/api/errores';
import type { Usuario } from '@/shared/api/tipos';
import { formatearFecha } from '@/shared/lib/fechas';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { PortadaLibro } from '@/shared/ui/portada-libro';
import { usePrestamosActivos } from '../queries';
import { useRecibirDevolucion } from '../use-recibir-devolucion';
import { EstadoPrestamo } from './estado-prestamo';

interface Props {
    usuario: Usuario;
    /** Vacía la caché de libros del servidor (Server Action que pasa la página). */
    alCambiarStock: () => Promise<void>;
}

/** Paso 2 del mostrador: préstamos sin devolver de la persona atendida, con "Devolver". */
export function PrestamosDelLector({ usuario, alCambiarStock }: Props) {
    const activos = usePrestamosActivos(usuario.id);
    const configuracion = useConfiguracion();
    const { aviso, devolviendo, titulo, recibir } = useRecibirDevolucion(alCambiarStock);

    const lista = activos.data?.data ?? [];
    const maximo = configuracion.data?.prestamos_max_activos;

    return (
        <section aria-labelledby="titulo-activos" className="flex flex-col gap-4">
            <div>
                <h3
                    ref={titulo}
                    tabIndex={-1}
                    id="titulo-activos"
                    className="text-xl font-semibold"
                >
                    Préstamos activos
                </h3>
                {maximo !== undefined && activos.isSuccess ? (
                    <p className="text-muted-foreground">
                        {lista.length} de {maximo} posibles.
                    </p>
                ) : null}
            </div>

            {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

            {activos.isPending ? (
                <div role="status" className="flex flex-col gap-2">
                    <span className="sr-only">Cargando préstamos</span>
                    <Esqueleto className="h-20 w-full" />
                </div>
            ) : activos.isError ? (
                <Aviso tipo="error">
                    No pudimos cargar sus préstamos. {mensajeError(activos.error)}
                </Aviso>
            ) : lista.length === 0 ? (
                <EstadoVacio titulo={`${usuario.nombre} no tiene préstamos activos`}>
                    Busca un libro para prestarle uno.
                </EstadoVacio>
            ) : (
                <ul className="flex flex-col gap-2">
                    {lista.map((prestamo) => (
                        <li
                            key={prestamo.id}
                            tabIndex={-1}
                            className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground"
                        >
                            <PortadaLibro
                                id={prestamo.libro_id}
                                titulo={prestamo.libro}
                                portada={prestamo.portada}
                                className="w-10 shrink-0 text-lg"
                            />
                            {/* El estado va DEBAJO del título y no al lado: en la columna del mostrador
                                (media pantalla) no caben título, píldora y botón en una sola fila. */}
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                                <div>
                                    <p className="line-clamp-2 font-semibold">{prestamo.libro}</p>
                                    <p className="text-sm text-muted-foreground">
                                        Prestado el {formatearFecha(prestamo.fecha_prestamo)}
                                    </p>
                                </div>
                                <EstadoPrestamo prestamo={prestamo} />
                            </div>
                            <Boton
                                variante="secundario"
                                className="shrink-0 self-center"
                                cargando={devolviendo.includes(prestamo.id)}
                                onClick={(evento) => void recibir(prestamo, evento.currentTarget)}
                            >
                                {devolviendo.includes(prestamo.id) ? 'Devolviendo…' : 'Devolver'}
                                <span className="sr-only"> «{prestamo.libro}»</span>
                            </Boton>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
