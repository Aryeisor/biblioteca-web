import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { Favoritos } from './favoritos';

export const metadata: Metadata = { title: 'Favoritos' };

export default function PaginaFavoritos() {
    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-[2rem] font-semibold sm:text-[2.5rem]">Favoritos</h1>
            {/* Lee ?pagina= en el navegador (useSearchParams): necesita Suspense. */}
            <Suspense fallback={<ComprobandoSesion />}>
                <Favoritos />
            </Suspense>
        </div>
    );
}
