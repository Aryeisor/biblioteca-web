import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
    cargarLibro,
    DetalleLibro,
    VolverAlCatalogo,
} from '@/features/libros/components/detalle-libro';
import { refrescarLibros } from '@/features/libros/acciones';
import { AccionPrestamo } from '@/features/prestamos/components/accion-prestamo';
import { MiResena } from '@/features/resenas/components/mi-resena';
import { ResenasLibro } from '@/features/resenas/components/resenas-libro';
import { Esqueleto } from '@/shared/ui/esqueleto';

export async function generateMetadata({ params }: PageProps<'/libros/[id]'>): Promise<Metadata> {
    const libro = await cargarLibro((await params).id).catch(() => null);
    return { title: libro ? libro.titulo : 'Libro no encontrado' };
}

export default function PaginaLibro({ params, searchParams }: PageProps<'/libros/[id]'>) {
    return (
        <>
            <VolverAlCatalogo />
            {/* params es un dato de la petición: el detalle va dentro de <Suspense>. */}
            <Suspense
                fallback={
                    <div role="status" className="flex flex-col gap-8 sm:flex-row">
                        <span className="sr-only">Cargando el libro</span>
                        <Esqueleto className="aspect-[3/4] w-40 sm:w-56" />
                        <div className="flex flex-1 flex-col gap-3">
                            <Esqueleto className="h-10 w-3/4" />
                            <Esqueleto className="h-6 w-1/2" />
                            <Esqueleto className="h-6 w-40 rounded-full" />
                        </div>
                    </div>
                }
            >
                <DetalleLibro
                    params={params}
                    accion={(libro) => (
                        <AccionPrestamo
                            libroId={libro.id}
                            titulo={libro.titulo}
                            stock={libro.stock}
                            alCambiarStock={refrescarLibros}
                        />
                    )}
                    resenas={(libro) => (
                        <Suspense
                            fallback={
                                <div role="status" className="flex flex-col gap-3">
                                    <span className="sr-only">Cargando las reseñas</span>
                                    <Esqueleto className="h-8 w-40" />
                                    <Esqueleto className="h-24 w-full" />
                                </div>
                            }
                        >
                            <ResenasLibro
                                libroId={libro.id}
                                searchParams={searchParams}
                                alCambiar={refrescarLibros}
                            >
                                <MiResena libroId={libro.id} alCambiar={refrescarLibros} />
                            </ResenasLibro>
                        </Suspense>
                    )}
                />
            </Suspense>
        </>
    );
}
