import type { ReactNode } from 'react';

interface Props {
    titulo: string;
    children?: ReactNode;
}

/** Estado vacío: invita a hacer algo en lugar de pedir disculpas. */
export function EstadoVacio({ titulo, children }: Props) {
    return (
        <section className="py-12 text-center">
            <h2 className="text-xl font-semibold">{titulo}</h2>
            {children ? <p className="mt-2 text-muted-foreground">{children}</p> : null}
        </section>
    );
}
