import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import type { Libro } from '@/shared/api/tipos';
import { BotonCompartir } from './boton-compartir';
import { DisponibilidadLibro } from './disponibilidad-libro';
import { PortadaLibro } from '@/shared/ui/portada-libro';

/** Géneros a la vista; el resto se resume en "+N" (el lector de pantalla los oye todos). */
const GENEROS_VISIBLES = 3;

interface Props {
    libro: Libro;
    /** Botón bajo la portada (el corazón). Lo compone la página: es de otra feature. */
    accion: ReactNode;
    /** h3 cuando la tarjeta está dentro de una sección con su propio h2. */
    nivel?: 'h2' | 'h3';
    /** Para las filas del inicio: sin ISBN ni disponibilidad. */
    compacta?: boolean;
}

/**
 * Toda la tarjeta lleva al detalle, pero el enlace real es solo el título (patrón "enlace
 * estirado"): el lector de pantalla anuncia un enlace con nombre claro, no una tarjeta entera.
 *
 * Rejilla: portada y botones (acción y Compartir) en la primera columna, texto en la segunda. En
 * móvil la portada mide lo que los dos botones juntos: w-22.
 */
export function TarjetaLibro({ libro, accion, nivel: Titulo = 'h2', compacta = false }: Props) {
    return (
        <article className="relative grid h-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(2.75rem,1fr)] gap-x-4 rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors duration-150 hover:border-border-strong has-[a:focus-visible]:border-ring sm:p-5">
            <PortadaLibro
                id={libro.id}
                titulo={libro.titulo}
                portada={libro.portada}
                className="w-22 sm:w-24"
            />
            <div className="row-span-2 flex min-w-0 flex-col gap-1">
                <Titulo className="line-clamp-2 text-xl font-semibold">
                    <Link
                        href={`/libros/${libro.id}`}
                        className="text-card-foreground after:absolute after:inset-0 after:rounded-lg focus-visible:shadow-none"
                    >
                        {libro.titulo}
                    </Link>
                </Titulo>
                <p className="text-muted-foreground">{libro.autor}</p>
                {libro.isbn && !compacta ? (
                    <p className="font-mono text-sm text-muted-foreground">ISBN {libro.isbn}</p>
                ) : null}
                {libro.generos.length > 0 ? (
                    <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">
                        <span className="sr-only">Géneros: </span>
                        {libro.generos.map((g, i) => (
                            <Fragment key={g.id}>
                                {/* El punto es decoración; el lector de pantalla oye una coma. */}
                                {i > 0 ? (
                                    <>
                                        <span
                                            aria-hidden
                                            className={i >= GENEROS_VISIBLES ? 'hidden' : undefined}
                                        >
                                            {' · '}
                                        </span>
                                        <span className="sr-only">, </span>
                                    </>
                                ) : null}
                                {/* nowrap: "Infantil y juvenil" no se parte entre dos líneas. */}
                                <span
                                    className={
                                        i >= GENEROS_VISIBLES ? 'sr-only' : 'whitespace-nowrap'
                                    }
                                >
                                    {g.nombre}
                                </span>
                            </Fragment>
                        ))}
                        {libro.generos.length > GENEROS_VISIBLES ? (
                            <span aria-hidden>
                                {' · '}+{libro.generos.length - GENEROS_VISIBLES}
                            </span>
                        ) : null}
                    </p>
                ) : null}
                {compacta ? null : (
                    <div className="mt-auto pt-2">
                        <DisponibilidadLibro stock={libro.stock} />
                    </div>
                )}
            </div>
            {accion}
            <BotonCompartir libroId={libro.id} titulo={libro.titulo} />
        </article>
    );
}
