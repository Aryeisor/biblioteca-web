import type { Metadata } from 'next';
import { Suspense } from 'react';
import { refrescarGeneros } from '@/features/generos/acciones';
import { GestionGeneros } from '@/features/generos/components/gestion-generos';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Gestión de géneros' };

export default function PaginaGestionGeneros() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <GestionGeneros alCambiar={refrescarGeneros} />
        </Suspense>
    );
}
