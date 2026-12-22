import { Star } from 'lucide-react';
import type { ResenaPublica } from '@/shared/api/tipos';
import { formatearFechaPublica } from '@/shared/lib/fechas';

/** Reseñas públicas. Todo texto de la persona se muestra como texto, nunca como HTML. */
export function ListaResenas({ resenas }: { resenas: ResenaPublica[] }) {
    return (
        <ul className="flex flex-col gap-4">
            {resenas.map((resena) => (
                <li key={resena.id}>
                    <article className="flex flex-col gap-2 rounded-md border p-4">
                        <h3 className="font-semibold break-words">{resena.autor_nombre}</h3>
                        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <Star aria-hidden className="size-4 shrink-0" />
                            <span>
                                <span className="sr-only">Puntuación: </span>
                                {resena.puntuacion} de 5
                            </span>
                            <span aria-hidden>·</span>
                            <time dateTime={resena.actualizado_en}>
                                {formatearFechaPublica(resena.actualizado_en)}
                            </time>
                        </p>
                        {resena.texto ? (
                            <p className="max-w-[70ch] break-words whitespace-pre-line">
                                {resena.texto}
                            </p>
                        ) : null}
                    </article>
                </li>
            ))}
        </ul>
    );
}
