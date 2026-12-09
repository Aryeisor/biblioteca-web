import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogoLibros } from '@/features/libros/components/catalogo-libros';

export const metadata: Metadata = { title: 'Catálogo' };

export default function PaginaCatalogo() {
    return (
        <>
            <h1 className="mb-6 text-[2rem] font-semibold sm:text-[2.5rem]">Catálogo</h1>
            <Suspense
                fallback={
                    <p role="status" className="text-muted-foreground">
                        Cargando libros…
                    </p>
                }
            >
                <CatalogoLibros />
            </Suspense>
        </>
    );
}
