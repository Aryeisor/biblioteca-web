import Link from 'next/link';
import type { ReactNode } from 'react';
import type { PaginaResenas } from '@/shared/api/tipos';
import { mensajeError } from '@/shared/api/errores';
import { Aviso } from '@/shared/ui/aviso';
import { Paginacion } from '@/shared/ui/paginacion';
import { listarResenas } from '../api.servidor';
import { paginaDeResenas } from '../pagina';
import { BorrarResenaAdmin } from './borrar-resena-admin';
import { ListaResenas } from './lista-resenas';
import { MarcaTuResena } from './marca-tu-resena';
import { ZonaModeracion } from './zona-moderacion';

interface Props {
    libroId: number;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
    /** Lo que va sobre la lista (mi reseña, que depende de la sesión). */
    children?: ReactNode;
    /** Vacía la caché del servidor tras moderar (la pasa la página). */
    alCambiar: () => Promise<void>;
}

/** Reseñas públicas del libro, paginadas con `?resenas=`. Si fallan, el libro se sigue viendo. */
export async function ResenasLibro({ libroId, searchParams, children, alCambiar }: Props) {
    const pagina = paginaDeResenas((await searchParams).resenas);

    let respuesta: PaginaResenas | null = null;
    let fallo: unknown;
    try {
        respuesta = await listarResenas(libroId, pagina);
    } catch (error) {
        fallo = error;
    }

    const hrefPagina = (n: number) =>
        n === 1 ? `/libros/${libroId}#resenas` : `/libros/${libroId}?resenas=${n}#resenas`;

    return (
        <section id="resenas" aria-labelledby="titulo-resenas" className="flex flex-col gap-4">
            <h2 id="titulo-resenas" className="text-2xl font-semibold sm:text-3xl">
                Reseñas
            </h2>
            {children}
            {/* Envuelve también el estado vacío: al borrar la última reseña el aviso sigue. */}
            <ZonaModeracion>
                {respuesta === null ? (
                    <Aviso tipo="error">{mensajeError(fallo)}</Aviso>
                ) : respuesta.paginacion.total === 0 ? (
                    <Aviso tipo="info" className="w-fit max-w-full">
                        Todavía nadie ha escrito sobre este libro.
                    </Aviso>
                ) : respuesta.data.length === 0 ? (
                    <Aviso tipo="info" className="w-fit max-w-full">
                        Esta página de reseñas no existe.{' '}
                        <Link href={hrefPagina(1)}>Ver las primeras reseñas</Link>
                    </Aviso>
                ) : (
                    <>
                        <ListaResenas
                            resenas={respuesta.data}
                            marca={(r) => <MarcaTuResena libroId={libroId} resenaId={r.id} />}
                            acciones={(r) => (
                                <BorrarResenaAdmin
                                    libroId={libroId}
                                    resenaId={r.id}
                                    autor={r.autor_nombre}
                                    alCambiar={alCambiar}
                                />
                            )}
                        />
                        <Paginacion
                            pagina={pagina}
                            totalPaginas={respuesta.paginacion.totalPaginas}
                            hrefPagina={hrefPagina}
                        />
                    </>
                )}
            </ZonaModeracion>
        </section>
    );
}
