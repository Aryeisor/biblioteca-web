import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BotonFavorito } from '@/features/favoritos/components/boton-favorito';
import { VolverAlCatalogo } from '@/features/libros/components/detalle-libro';
import { EsqueletoListaLibros } from '@/features/libros/components/esqueleto-lista-libros';
import { LibrosRecientes } from '@/features/libros/components/libros-recientes';

export const metadata: Metadata = { title: 'Recién agregados' };

export default function PaginaRecientes() {
    return (
        <>
            <VolverAlCatalogo />
            <h1 className="mb-6 text-[2rem] font-semibold sm:text-[2.5rem]">Recién agregados</h1>
            <Suspense fallback={<EsqueletoListaLibros />}>
                <LibrosRecientes
                    accion={(libro) => <BotonFavorito libroId={libro.id} titulo={libro.titulo} />}
                />
            </Suspense>
        </>
    );
}
