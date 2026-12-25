import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BotonFavorito } from '@/features/favoritos/components/boton-favorito';
import { CatalogoLibros } from '@/features/libros/components/catalogo-libros';
import { EsqueletoListaLibros } from '@/features/libros/components/esqueleto-lista-libros';
import { FiltrosConGeneros } from '@/features/libros/components/filtros-con-generos';
import { Esqueleto } from '@/shared/ui/esqueleto';

export const metadata: Metadata = { title: 'Catálogo' };

export default function PaginaCatalogo({ searchParams }: PageProps<'/'>) {
    return (
        <>
            <h1 className="mb-6 text-[2rem] font-semibold sm:text-[2.5rem]">Catálogo</h1>
            {/* La barra lee la URL en el navegador (useSearchParams): necesita su propio Suspense. */}
            <Suspense fallback={<Esqueleto className="mb-6 h-[9.5rem] w-full lg:h-[4.5rem]" />}>
                <FiltrosConGeneros />
            </Suspense>
            <Suspense fallback={<EsqueletoListaLibros />}>
                <CatalogoLibros
                    searchParams={searchParams}
                    accion={(libro) => <BotonFavorito libroId={libro.id} titulo={libro.titulo} />}
                />
            </Suspense>
        </>
    );
}
