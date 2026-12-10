import Link from 'next/link';
import type { Libro } from '@/shared/api/tipos';
import { DisponibilidadLibro } from './disponibilidad-libro';
import { PortadaLibro } from '@/shared/ui/portada-libro';

/**
 * Toda la tarjeta lleva al detalle, pero el enlace real es solo el título (patrón "enlace
 * estirado"): el lector de pantalla anuncia un enlace con nombre claro, no una tarjeta entera.
 */
export function TarjetaLibro({ libro }: { libro: Libro }) {
    return (
        <article className="relative flex h-full gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors duration-150 hover:border-border-strong has-[a:focus-visible]:border-ring sm:p-5">
            <PortadaLibro id={libro.id} titulo={libro.titulo} className="w-20 sm:w-24" />
            <div className="flex min-w-0 flex-col gap-1">
                <h2 className="line-clamp-2 text-xl font-semibold">
                    <Link
                        href={`/libros/${libro.id}`}
                        className="text-card-foreground after:absolute after:inset-0 after:rounded-lg focus-visible:shadow-none"
                    >
                        {libro.titulo}
                    </Link>
                </h2>
                <p className="text-muted-foreground">{libro.autor}</p>
                {libro.isbn ? (
                    <p className="font-mono text-sm text-muted-foreground">ISBN {libro.isbn}</p>
                ) : null}
                <div className="mt-auto pt-2">
                    <DisponibilidadLibro stock={libro.stock} />
                </div>
            </div>
        </article>
    );
}
