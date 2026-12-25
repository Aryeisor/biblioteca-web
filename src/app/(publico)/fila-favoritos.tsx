'use client';

import { BotonFavorito } from '@/features/favoritos/components/boton-favorito';
import { FavoritosRecientes } from '@/features/favoritos/components/favoritos-recientes';
import { EsqueletoFila, FilaLibros } from '@/features/libros/components/fila-libros';

/** Une favoritos (los datos) y libros (la fila). Del cliente, por la función que recibe. */
export function FilaFavoritos() {
    return (
        <FavoritosRecientes cargando={<EsqueletoFila />}>
            {(libros) => (
                <FilaLibros
                    titulo="Tus favoritos"
                    libros={libros}
                    accion={(libro) => <BotonFavorito libroId={libro.id} titulo={libro.titulo} />}
                    verTodos={{ href: '/favoritos', nombre: 'Ver todos tus favoritos' }}
                />
            )}
        </FavoritosRecientes>
    );
}
