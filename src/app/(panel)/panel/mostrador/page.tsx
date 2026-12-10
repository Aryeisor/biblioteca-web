import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { Mostrador } from './mostrador';

export const metadata: Metadata = { title: 'Mostrador' };

export default function PaginaMostrador() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <Mostrador />
        </Suspense>
    );
}
