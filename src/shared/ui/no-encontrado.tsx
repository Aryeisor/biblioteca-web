import Link from 'next/link';

interface Props {
    titulo: string;
    texto: string;
    enlace: string;
}

/**
 * Lo que muestra una página not-found. Sin nada interactivo: Next envía el not-found de la raíz con
 * todas las páginas, y un componente de cliente aquí lo descargaría todo el mundo.
 */
export function NoEncontrado({ titulo, texto, enlace }: Props) {
    return (
        <section className="py-12 text-center">
            <h1 className="mb-2 text-2xl font-semibold">{titulo}</h1>
            <p className="mb-4 text-muted-foreground">{texto}</p>
            <Link href="/" className="inline-flex min-h-11 items-center">
                {enlace}
            </Link>
        </section>
    );
}
