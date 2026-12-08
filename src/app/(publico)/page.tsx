import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogoLibros } from '@/features/libros/components/catalogo-libros';

export const metadata: Metadata = { title: 'Catálogo' };

export default function PaginaCatalogo() {
    return (
        <>
            <h1 className="mb-6 text-3xl font-semibold">Catálogo</h1>
            <Suspense fallback={<p role="status">Cargando libros…</p>}>
                <CatalogoLibros />
            </Suspense>
        </>
    );
}
