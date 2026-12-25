'use client';

import { BotonFavorito } from '@/features/favoritos/components/boton-favorito';
import { MisFavoritos } from '@/features/favoritos/components/mis-favoritos';
import { EsqueletoListaLibros } from '@/features/libros/components/esqueleto-lista-libros';
import { ListaLibros } from '@/features/libros/components/lista-libros';

/**
 * Une dos features: favoritos sabe cuáles son, libros sabe dibujarlos. Es un Client Component
 * porque un Server Component no puede pasar funciones (`children`) a uno del cliente.
 */
export function Favoritos() {
    return (
        <MisFavoritos cargando={<EsqueletoListaLibros />}>
            {(libros) => (
                <ListaLibros
                    libros={libros}
                    accion={(libro) => <BotonFavorito libroId={libro.id} titulo={libro.titulo} />}
                />
            )}
        </MisFavoritos>
    );
}
