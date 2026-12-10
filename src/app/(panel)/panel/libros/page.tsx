import type { Metadata } from 'next';
import { Suspense } from 'react';
import { refrescarLibros } from '@/features/libros/acciones';
import { GestionLibros } from '@/features/libros/components/gestion-libros';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Gestión de libros' };

export default function PaginaGestionLibros() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <GestionLibros alCambiar={refrescarLibros} />
        </Suspense>
    );
}
