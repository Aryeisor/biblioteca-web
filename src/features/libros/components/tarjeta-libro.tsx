import type { Libro } from '@/shared/api/tipos';
import { DisponibilidadLibro } from './disponibilidad-libro';
import { PortadaLibro } from './portada-libro';

export function TarjetaLibro({ libro }: { libro: Libro }) {
    return (
        <article className="flex h-full gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-5">
            <PortadaLibro id={libro.id} titulo={libro.titulo} className="w-20 sm:w-24" />
            <div className="flex min-w-0 flex-col gap-1">
                <h2 className="line-clamp-2 text-xl font-semibold">{libro.titulo}</h2>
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
