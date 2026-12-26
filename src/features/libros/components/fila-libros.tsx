import Link from 'next/link';
import { useId, type ReactNode } from 'react';
import type { Libro } from '@/shared/api/tipos';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { ListaLibros, REJILLA_LIBROS } from './lista-libros';

interface Props {
    titulo: string;
    libros: Libro[];
    accion: (libro: Libro) => ReactNode;
    /** Adónde lleva "Ver todos". `nombre` es lo que oye el lector de pantalla: empieza por el texto. */
    verTodos?: { href: string; nombre: string; texto?: string };
}

/** Sección del inicio: un título y sus libros, con la misma rejilla que el catálogo. */
export function FilaLibros({ titulo, libros, accion, verTodos }: Props) {
    const id = useId();
    return (
        <section aria-labelledby={id}>
            <div className="mb-2 flex min-h-11 items-center justify-between gap-4">
                <h2 id={id} className="text-2xl font-semibold">
                    {titulo}
                </h2>
                {verTodos ? (
                    <Link
                        href={verTodos.href}
                        aria-label={verTodos.nombre}
                        className="inline-flex min-h-11 shrink-0 items-center"
                    >
                        {verTodos.texto ?? 'Ver todos'}
                    </Link>
                ) : null}
            </div>
            <ListaLibros libros={libros} accion={accion} nivel="h3" compacta />
        </section>
    );
}

/**
 * Mide lo mismo que la fila: al llegar los libros, lo de abajo no se mueve. Aparece tras 200 ms.
 * Sin role="status": hay varias filas y el catálogo de abajo ya anuncia "Cargando libros".
 */
export function EsqueletoFila() {
    return (
        <div aria-hidden className="animate-[aparecer_150ms_ease-out_200ms_forwards] opacity-0">
            <Esqueleto className="mt-1.5 mb-3.5 h-8 w-48" />
            <div className={REJILLA_LIBROS}>
                {Array.from({ length: 3 }, (_, i) => (
                    <Esqueleto key={i} className="h-52.5 sm:h-57.5" />
                ))}
            </div>
        </div>
    );
}
