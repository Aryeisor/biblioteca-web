import type { Metadata } from 'next';
import { Suspense } from 'react';
import { refrescarAutores } from '@/features/autores/acciones';
import { GestionAutores } from '@/features/autores/components/gestion-autores';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Gestión de autores' };

export default function PaginaGestionAutores() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <GestionAutores alCambiar={refrescarAutores} />
        </Suspense>
    );
}
