import Link from 'next/link';
import type { PaginaResenas } from '@/shared/api/tipos';
import { mensajeError } from '@/shared/api/errores';
import { Aviso } from '@/shared/ui/aviso';
import { Paginacion } from '@/shared/ui/paginacion';
import { listarResenas } from '../api.servidor';
import { paginaDeResenas } from '../pagina';
import { ListaResenas } from './lista-resenas';

interface Props {
    libroId: number;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Reseñas públicas del libro, paginadas con `?resenas=`. Si fallan, el libro se sigue viendo. */
export async function ResenasLibro({ libroId, searchParams }: Props) {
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
        <section id="resenas" aria-labelledby="titulo-resenas" className="flex flex-col gap-3">
            <h2 id="titulo-resenas" className="text-2xl font-semibold sm:text-3xl">
                Reseñas
            </h2>
            {respuesta === null ? (
                <Aviso tipo="error">{mensajeError(fallo)}</Aviso>
            ) : respuesta.paginacion.total === 0 ? (
                <p className="text-muted-foreground">Todavía nadie ha escrito sobre este libro.</p>
            ) : respuesta.data.length === 0 ? (
                <Aviso tipo="info">
                    Esta página de reseñas no existe.{' '}
                    <Link href={hrefPagina(1)}>Ver las primeras reseñas</Link>
                </Aviso>
            ) : (
                <>
                    <ListaResenas resenas={respuesta.data} />
                    <Paginacion
                        pagina={pagina}
                        totalPaginas={respuesta.paginacion.totalPaginas}
                        hrefPagina={hrefPagina}
                    />
                </>
            )}
        </section>
    );
}
