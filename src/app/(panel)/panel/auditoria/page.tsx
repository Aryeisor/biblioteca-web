import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { RegistroConNombres } from './registro';

export const metadata: Metadata = { title: 'Auditoría' };

export default function PaginaAuditoria() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <RegistroConNombres />
        </Suspense>
    );
}
