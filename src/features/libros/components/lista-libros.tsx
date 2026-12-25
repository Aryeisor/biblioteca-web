import type { ReactNode } from 'react';
import type { Libro } from '@/shared/api/tipos';
import { TarjetaLibro } from './tarjeta-libro';

/** Comparte la rejilla con EsqueletoListaLibros para que la carga no salte de tamaño. */
export const REJILLA_LIBROS = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

interface Props {
    libros: Libro[];
    accion: (libro: Libro) => ReactNode;
    nivel?: 'h2' | 'h3';
    compacta?: boolean;
}

export function ListaLibros({ libros, accion, nivel, compacta }: Props) {
    return (
        <ul className={REJILLA_LIBROS}>
            {libros.map((libro) => (
                <li key={libro.id}>
                    <TarjetaLibro
                        libro={libro}
                        accion={accion(libro)}
                        nivel={nivel}
                        compacta={compacta}
                    />
                </li>
            ))}
        </ul>
    );
}
