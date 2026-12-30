import type { Metadata } from 'next';
import { NoEncontrado } from '@/shared/ui/no-encontrado';

export const metadata: Metadata = { title: 'Página no encontrada' };

/** Cualquier dirección que no existe. Un libro que no existe tiene la suya, en libros/[id]. */
export default function PaginaNoEncontrada() {
    return (
        <NoEncontrado
            titulo="No encontramos esta página"
            texto="Puede que el enlace esté incompleto o que la página ya no exista."
            enlace="Ir al catálogo"
        />
    );
}
