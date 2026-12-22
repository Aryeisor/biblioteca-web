import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RegistroAuditoria } from '@/features/auditoria/components/registro-auditoria';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Auditoría' };

export default function PaginaAuditoria() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <RegistroAuditoria />
        </Suspense>
    );
}
