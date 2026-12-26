import { ArrowLeft, Tag } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import type { Libro, LibroDetalle } from '@/shared/api/tipos';
import { obtenerLibro } from '../api.servidor';
import { BotonCompartir } from './boton-compartir';
import { DisponibilidadLibro } from './disponibilidad-libro';
import { Pildora } from '@/shared/ui/pildora';
import { PortadaLibro } from '@/shared/ui/portada-libro';
import { SeccionTarjeta } from '@/shared/ui/seccion-tarjeta';
import { ResumenResenas } from './resumen-resenas';

/** Convierte el segmento de la URL en id válido para la API (entero de 1 a 2147483647). */
export function idDesdeParametro(valor: string): number | null {
    if (!/^\d+$/.test(valor)) return null;
    const id = Number(valor);
    return id >= 1 && id <= 2_147_483_647 ? id : null;
}

/** El libro de la URL, o null si el id no es válido o el libro no existe (→ not-found). */
export async function cargarLibro(valor: string): Promise<LibroDetalle | null> {
    const id = idDesdeParametro(valor);
    return id === null ? null : obtenerLibro(id);
}

interface Props {
    params: Promise<{ id: string }>;
    /** El botón bajo la portada (el corazón). Lo compone la página: es de otra feature. */
    bajoPortada: (libro: Libro) => ReactNode;
    /** Lo que va con la disponibilidad, en «Préstamo» (la acción de préstamo). La compone la página. */
    accion: (libro: Libro) => ReactNode;
    /** Las tarjetas de reseñas, debajo del resumen de valoración. Las compone la página (no hay feature a feature). */
    resenas: (libro: Libro) => ReactNode;
}

export async function DetalleLibro({ params, bajoPortada, accion, resenas }: Props) {
    const libro = await cargarLibro((await params).id);
    if (!libro) notFound();

    return (
        // Una, dos o tres columnas con el mismo orden en el HTML: es el que siguen el teclado y el
        // lector de pantalla. La última fila (1fr) absorbe el alto de la portada y del préstamo.
        <article className="grid grid-cols-1 gap-8 sm:grid-cols-[14rem_minmax(0,1fr)] sm:grid-rows-[auto_auto_1fr] lg:grid-cols-[14rem_minmax(0,1fr)_16rem] lg:grid-rows-[auto_1fr]">
            {/* La segunda columna deja que los avisos de los botones usen todo el ancho en móvil, y no
                solo el de la portada. */}
            <div className="grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(2.75rem,auto)] gap-y-2 self-start sm:row-span-3 lg:row-span-2">
                <PortadaLibro
                    id={libro.id}
                    titulo={libro.titulo}
                    portada={libro.portada}
                    grande
                    className="w-40 text-6xl sm:w-56 sm:text-7xl"
                />
                {bajoPortada(libro)}
                <BotonCompartir libroId={libro.id} titulo={libro.titulo} />
            </div>
            <div className="flex flex-col gap-6 sm:col-start-2">
                <h1 className="text-[2rem] font-semibold wrap-anywhere sm:text-[2.5rem]">
                    {libro.titulo}
                </h1>
                {/* Lista de descripción: cada dato con su nombre, también para el lector de pantalla. */}
                <dl className="grid grid-cols-[8.5rem_1fr] items-center gap-x-4 gap-y-3">
                    <dt className="text-muted-foreground">Autor</dt>
                    <dd>
                        <Link href={`/?autorId=${libro.autor_id}`}>{libro.autor}</Link>
                    </dd>
                    {libro.isbn ? (
                        <>
                            <dt className="text-muted-foreground">ISBN</dt>
                            <dd className="font-mono text-sm">{libro.isbn}</dd>
                        </>
                    ) : null}
                </dl>
                {libro.generos.length > 0 ? (
                    <ul aria-label="Géneros" className="flex flex-wrap gap-2">
                        {libro.generos.map((g) => (
                            <li key={g.id}>
                                <Link
                                    href={`/?genero=${g.id}`}
                                    className="inline-flex min-h-11 items-center"
                                >
                                    <Pildora icono={Tag}>{g.nombre}</Pildora>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : null}
            </div>
            {/* Sigue a la vista al bajar, salvo en ventanas bajas: su parte inferior no se alcanzaría. */}
            <div className="self-start sm:col-start-2 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:[@media(min-height:32rem)]:sticky lg:[@media(min-height:32rem)]:top-4">
                <SeccionTarjeta id="prestamo" titulo="Préstamo">
                    <div>
                        <DisponibilidadLibro stock={libro.stock} />
                    </div>
                    {accion(libro)}
                </SeccionTarjeta>
            </div>
            <div className="flex flex-col gap-6 sm:col-start-2">
                {libro.descripcion ? (
                    <SeccionTarjeta id="descripcion" titulo="Descripción">
                        <p className="max-w-[70ch] break-words whitespace-pre-line">
                            {libro.descripcion}
                        </p>
                    </SeccionTarjeta>
                ) : null}
                <ResumenResenas resumen={libro.resenas_resumen} />
                {resenas(libro)}
            </div>
        </article>
    );
}

export function VolverAlCatalogo() {
    return (
        <Link href="/" className="mb-6 inline-flex min-h-11 items-center gap-1.5">
            <ArrowLeft aria-hidden className="size-4" />
            Volver al catálogo
        </Link>
    );
}
