'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useConfiguracion } from '@/shared/api/configuracion';
import { mensajeError } from '@/shared/api/errores';
import { ComprobandoSesion, useUsuarioActual } from '@/shared/auth/requiere-sesion';
import { formatearFecha } from '@/shared/lib/fechas';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { PortadaLibro } from '@/shared/ui/portada-libro';
import { useMisPrestamos, usePrestamosActivos, type EstadoFiltroPrestamos } from '../queries';
import { EstadoPrestamo } from './estado-prestamo';

const FILTROS: readonly { valor: EstadoFiltroPrestamos; etiqueta: string }[] = [
    { valor: 'activos', etiqueta: 'Activos' },
    { valor: 'vencidos', etiqueta: 'Vencidos' },
    { valor: 'todos', etiqueta: 'Historial' },
];

const VACIOS: Record<EstadoFiltroPrestamos, { titulo: string; texto: string; conEnlace: boolean }> =
    {
        activos: {
            titulo: 'No tienes préstamos activos',
            texto: 'Explora el catálogo y pide tu próximo libro.',
            conEnlace: true,
        },
        vencidos: {
            titulo: 'No tienes préstamos vencidos',
            texto: 'Todo al día.',
            conEnlace: false,
        },
        todos: {
            titulo: 'Aún no has pedido libros',
            texto: 'Cuando pidas uno, aparecerá aquí.',
            conEnlace: true,
        },
    };

function leerEstado(valor: string | null): EstadoFiltroPrestamos {
    return valor === 'vencidos' || valor === 'todos' ? valor : 'activos';
}

export function MisPrestamos() {
    const usuario = useUsuarioActual();
    const estado = leerEstado(useSearchParams().get('estado'));
    const prestamos = useMisPrestamos(usuario?.id ?? null, estado);
    const activos = usePrestamosActivos(usuario?.id ?? null);
    const configuracion = useConfiguracion();

    if (!usuario) return <ComprobandoSesion />;

    const maximo = configuracion.data?.prestamos_max_activos;
    const cantidadActivos = activos.data?.data.length;
    const lista = prestamos.data?.pages.flatMap((pagina) => pagina.data) ?? [];

    return (
        <div className="flex flex-col gap-6">
            {maximo !== undefined && cantidadActivos !== undefined ? (
                <p className="text-muted-foreground">
                    Tienes {pluralizar(cantidadActivos, 'préstamo activo', 'préstamos activos')} de{' '}
                    {maximo} posibles.
                </p>
            ) : null}

            {/* Filtros como enlaces: quedan en la URL (?estado=) y se pueden compartir. */}
            <nav aria-label="Filtrar préstamos">
                <ul className="inline-flex rounded-md border border-border-strong p-0.5">
                    {FILTROS.map(({ valor, etiqueta }) => (
                        <li key={valor}>
                            <Link
                                href={
                                    valor === 'activos'
                                        ? '/mis-prestamos'
                                        : `/mis-prestamos?estado=${valor}`
                                }
                                scroll={false}
                                aria-current={estado === valor ? 'page' : undefined}
                                className="inline-flex min-h-11 items-center rounded-sm px-4 text-sm text-foreground hover:bg-muted aria-[current=page]:bg-secondary aria-[current=page]:font-semibold"
                            >
                                {etiqueta}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>

            {prestamos.isPending ? (
                <div role="status">
                    <span className="sr-only">Cargando tus préstamos</span>
                    <ul aria-hidden className="flex flex-col gap-3">
                        {Array.from({ length: 3 }, (_, i) => (
                            <li
                                key={i}
                                className="flex gap-4 rounded-lg border border-border bg-card p-4"
                            >
                                <Esqueleto className="aspect-[2/3] w-14 shrink-0 self-start" />
                                <div className="flex flex-1 flex-col gap-2">
                                    <Esqueleto className="h-5 w-2/3" />
                                    <Esqueleto className="h-4 w-1/3" />
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : prestamos.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar tus préstamos. {mensajeError(prestamos.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void prestamos.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : lista.length === 0 ? (
                <EstadoVacio titulo={VACIOS[estado].titulo}>
                    {VACIOS[estado].texto}{' '}
                    {VACIOS[estado].conEnlace ? <Link href="/">Ver catálogo</Link> : null}
                </EstadoVacio>
            ) : (
                <>
                    <ul className="flex flex-col gap-3">
                        {lista.map((prestamo) => (
                            <li key={prestamo.id}>
                                <article className="flex gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground">
                                    <PortadaLibro
                                        id={prestamo.libro_id}
                                        titulo={prestamo.libro}
                                        portada={prestamo.portada}
                                        className="w-14 self-start text-2xl"
                                    />
                                    <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0">
                                            <h2 className="text-lg font-semibold">
                                                <Link
                                                    href={`/libros/${prestamo.libro_id}`}
                                                    className="text-card-foreground"
                                                >
                                                    {prestamo.libro}
                                                </Link>
                                            </h2>
                                            <p className="text-sm text-muted-foreground">
                                                Prestado el{' '}
                                                {formatearFecha(prestamo.fecha_prestamo)}
                                            </p>
                                        </div>
                                        <EstadoPrestamo prestamo={prestamo} />
                                    </div>
                                </article>
                            </li>
                        ))}
                    </ul>

                    {prestamos.hasNextPage ? (
                        <Boton
                            variante="secundario"
                            className="self-center"
                            cargando={prestamos.isFetchingNextPage}
                            onClick={() => void prestamos.fetchNextPage()}
                        >
                            {prestamos.isFetchingNextPage ? 'Cargando…' : 'Cargar más'}
                        </Boton>
                    ) : null}
                </>
            )}

            {/* Se anuncia cuántos hay tras cada carga (accesibilidad.md, sección 6). */}
            <p role="status" className="sr-only">
                {prestamos.isSuccess
                    ? `Mostrando ${pluralizar(lista.length, 'préstamo', 'préstamos')}`
                    : ''}
            </p>
        </div>
    );
}
