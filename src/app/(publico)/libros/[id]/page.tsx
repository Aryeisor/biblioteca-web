import type { Metadata, ResolvingMetadata } from 'next';
import { Suspense } from 'react';
import { BotonFavorito } from '@/features/favoritos/components/boton-favorito';
import {
    cargarLibro,
    DetalleLibro,
    VolverAlCatalogo,
} from '@/features/libros/components/detalle-libro';
import { refrescarLibros } from '@/features/libros/acciones';
import { metadatosDeLibro } from '@/features/libros/metadatos';
import { AccionPrestamo } from '@/features/prestamos/components/accion-prestamo';
import { MiResena } from '@/features/resenas/components/mi-resena';
import { ResenasLibro } from '@/features/resenas/components/resenas-libro';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { SeccionTarjeta } from '@/shared/ui/seccion-tarjeta';

export async function generateMetadata(
    { params }: PageProps<'/libros/[id]'>,
    parent: ResolvingMetadata,
): Promise<Metadata> {
    const libro = await cargarLibro((await params).id).catch(() => undefined);
    // La API falló: queda lo general. «No encontrado» sería falso, y un chat puede guardarlo.
    if (libro === undefined) return {};
    if (libro === null) return { title: 'Libro no encontrado' };
    return metadatosDeLibro(libro, (await parent).openGraph);
}

export default function PaginaLibro({ params, searchParams }: PageProps<'/libros/[id]'>) {
    return (
        <>
            <VolverAlCatalogo />
            {/* params es un dato de la petición: el detalle va dentro de <Suspense>. */}
            <Suspense
                fallback={
                    <div
                        role="status"
                        className="grid grid-cols-1 gap-8 sm:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)_16rem]"
                    >
                        <span className="sr-only">Cargando el libro</span>
                        {/* mb-13: el hueco del corazón (gap-y-2 + 2.75rem). */}
                        <Esqueleto className="mb-13 aspect-[2/3] w-40 self-start sm:row-span-2 sm:w-56 lg:row-span-1" />
                        <div className="flex flex-col gap-3">
                            <Esqueleto className="h-10 w-3/4" />
                            <Esqueleto className="h-6 w-1/2" />
                            <Esqueleto className="h-6 w-40 rounded-full" />
                        </div>
                        <Esqueleto className="h-44 rounded-lg" />
                    </div>
                }
            >
                <DetalleLibro
                    params={params}
                    bajoPortada={(libro) => (
                        <BotonFavorito libroId={libro.id} titulo={libro.titulo} />
                    )}
                    accion={(libro) => (
                        <AccionPrestamo
                            libroId={libro.id}
                            titulo={libro.titulo}
                            stock={libro.stock}
                            alCambiarStock={refrescarLibros}
                        />
                    )}
                    resenas={(libro) => (
                        <>
                            <SeccionTarjeta id="mi-resena" titulo="Tu reseña">
                                <MiResena libroId={libro.id} alCambiar={refrescarLibros} />
                            </SeccionTarjeta>
                            <Suspense
                                fallback={
                                    <div role="status">
                                        <span className="sr-only">Cargando las reseñas</span>
                                        <Esqueleto className="h-44 rounded-lg" />
                                    </div>
                                }
                            >
                                <ResenasLibro
                                    libroId={libro.id}
                                    searchParams={searchParams}
                                    alCambiar={refrescarLibros}
                                />
                            </Suspense>
                        </>
                    )}
                />
            </Suspense>
        </>
    );
}
