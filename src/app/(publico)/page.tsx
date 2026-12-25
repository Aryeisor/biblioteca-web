import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BotonFavorito } from '@/features/favoritos/components/boton-favorito';
import { CatalogoLibros } from '@/features/libros/components/catalogo-libros';
import { EsqueletoListaLibros } from '@/features/libros/components/esqueleto-lista-libros';
import { FilasInicio } from '@/features/libros/components/filas-inicio';
import { FiltrosConGeneros } from '@/features/libros/components/filtros-con-generos';
import { AvisoPrestamos } from '@/features/prestamos/components/aviso-prestamos';
import type { Libro } from '@/shared/api/tipos';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { FilaFavoritos } from './fila-favoritos';

export const metadata: Metadata = { title: 'Catálogo' };

const ID_CATALOGO = 'todos-los-libros';

const corazon = (libro: Libro) => <BotonFavorito libroId={libro.id} titulo={libro.titulo} />;

export default function PaginaCatalogo({ searchParams }: PageProps<'/'>) {
    return (
        <>
            <h1 className="mb-6 text-[2rem] font-semibold sm:text-[2.5rem]">Catálogo</h1>
            {/* La barra lee la URL en el navegador (useSearchParams): necesita su propio Suspense. */}
            <Suspense fallback={<Esqueleto className="mb-6 h-[9.5rem] w-full lg:h-[4.5rem]" />}>
                <FiltrosConGeneros />
            </Suspense>
            {/* Filas y catálogo aparecen juntos: hasta leer la URL no se sabe si hay filas, y si el
                catálogo se dibujara antes, las filas lo empujarían hacia abajo. */}
            <Suspense fallback={<EsqueletoListaLibros />}>
                <FilasInicio
                    searchParams={searchParams}
                    accion={corazon}
                    idCatalogo={ID_CATALOGO}
                    aviso={<AvisoPrestamos />}
                >
                    <FilaFavoritos />
                </FilasInicio>
                <div id={ID_CATALOGO} className="scroll-mt-4">
                    <Suspense fallback={<EsqueletoListaLibros />}>
                        <CatalogoLibros searchParams={searchParams} accion={corazon} />
                    </Suspense>
                </div>
            </Suspense>
        </>
    );
}
