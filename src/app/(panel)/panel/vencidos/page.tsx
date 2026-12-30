import type { Metadata } from 'next';
import { Suspense } from 'react';
import { refrescarLibros } from '@/features/libros/acciones';
import { PrestamosVencidos } from '@/features/prestamos/components/prestamos-vencidos';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Préstamos vencidos' };

export default function PaginaVencidos() {
    return (
        <Suspense fallback={<ComprobandoSesion />}>
            <PrestamosVencidos alCambiarStock={refrescarLibros} />
        </Suspense>
    );
}
