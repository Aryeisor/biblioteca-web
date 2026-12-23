import { Star } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ResenaPublica } from '@/shared/api/tipos';
import { cn } from '@/shared/lib/cn';
import { formatearFechaPublica } from '@/shared/lib/fechas';

const ESTRELLAS = [1, 2, 3, 4, 5] as const;

/** Reseñas públicas. Todo texto de la persona se muestra como texto, nunca como HTML. */
interface Props {
    resenas: ResenaPublica[];
    /** Algo extra sobre cada tarjeta (la marca "Tu reseña", que depende de la sesión). */
    marca?: (resena: ResenaPublica) => ReactNode;
    /** Botones bajo cada tarjeta (moderación). */
    acciones?: (resena: ResenaPublica) => ReactNode;
}

export function ListaResenas({ resenas, marca, acciones }: Props) {
    return (
        <ul className="flex flex-col gap-4">
            {resenas.map((resena) => (
                <li key={resena.id}>
                    <article className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 text-card-foreground">
                        {marca?.(resena)}
                        <h3 className="font-semibold break-words">{resena.autor_nombre}</h3>
                        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            {/* Decoración: la puntuación ya está en texto. */}
                            <span aria-hidden className="flex shrink-0">
                                {ESTRELLAS.map((n) => (
                                    <Star
                                        key={n}
                                        className={cn(
                                            'size-4',
                                            n <= resena.puntuacion && 'fill-current',
                                        )}
                                    />
                                ))}
                            </span>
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
                        {acciones?.(resena)}
                    </article>
                </li>
            ))}
        </ul>
    );
}
