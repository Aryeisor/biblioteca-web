import type { ReactNode } from 'react';

interface Props {
    /** Ancla de la sección (`#resenas`). */
    id: string;
    titulo: string;
    children: ReactNode;
}

/** Sección de una página en su propia tarjeta. Dentro no van otras tarjetas: se separa con líneas. */
export function SeccionTarjeta({ id, titulo, children }: Props) {
    return (
        <section
            id={id}
            aria-labelledby={`titulo-${id}`}
            className="flex scroll-mt-4 flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-6"
        >
            <h2 id={`titulo-${id}`} className="text-2xl font-semibold">
                {titulo}
            </h2>
            {children}
        </section>
    );
}
