import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogoLibros } from '@/features/libros/components/catalogo-libros';
import { EsqueletoListaLibros } from '@/features/libros/components/esqueleto-lista-libros';
import { BarraFiltrosCatalogo } from '@/features/libros/components/barra-filtros-catalogo';
import { Esqueleto } from '@/shared/ui/esqueleto';

export const metadata: Metadata = { title: 'Catálogo' };

export default function PaginaCatalogo({ searchParams }: PageProps<'/'>) {
    return (
        <>
            <h1 className="mb-6 text-[2rem] font-semibold sm:text-[2.5rem]">Catálogo</h1>
            {/* La barra lee la URL en el navegador (useSearchParams): necesita su propio Suspense. */}
            <Suspense fallback={<Esqueleto className="mb-6 h-[4.5rem] w-full" />}>
                <BarraFiltrosCatalogo />
            </Suspense>
            <Suspense fallback={<EsqueletoListaLibros />}>
                <CatalogoLibros searchParams={searchParams} />
            </Suspense>
        </>
    );
}
