import type { Metadata } from 'next';
import { Suspense } from 'react';
import { GestionUsuarios } from '@/features/usuarios/components/gestion-usuarios';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Usuarios' };

export default function PaginaUsuarios() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <GestionUsuarios />
        </Suspense>
    );
}
