import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MisPrestamos } from '@/features/prestamos/components/mis-prestamos';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Mis préstamos' };

export default function PaginaMisPrestamos() {
    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-6">
            <h1 className="text-[2rem] font-semibold sm:text-[2.5rem]">Mis préstamos</h1>
            {/* Lee ?estado= en el navegador (useSearchParams): necesita Suspense. */}
            <Suspense fallback={<ComprobandoSesion />}>
                <MisPrestamos />
            </Suspense>
        </div>
    );
}
