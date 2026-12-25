import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Libro } from '@/shared/api/tipos';
import { pluralizar } from '@/shared/lib/plural';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { Paginacion } from '@/shared/ui/paginacion';
import { listarLibros } from '../api.servidor';
import { aConsultaApi, esInicio, hayFiltros, hrefCatalogo, leerFiltros } from '../filtros-catalogo';
import { ListaLibros } from './lista-libros';

interface Props {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
    /** Lo que depende de la sesión en cada tarjeta (el corazón). Lo compone la página. */
    accion: (libro: Libro) => ReactNode;
}

export async function CatalogoLibros({ searchParams, accion }: Props) {
    // searchParams es un dato de la petición: por eso este componente va dentro de <Suspense>
    // y la página se pide a la API al recibir la petición (no al compilar).
    const filtros = leerFiltros(await searchParams);
    const { data: libros, paginacion } = await listarLibros(aConsultaApi(filtros));
    const conFiltros = hayFiltros(filtros);

    if (libros.length === 0) {
        if (conFiltros) {
            return (
                <EstadoVacio titulo="No encontramos libros con esa búsqueda">
                    Prueba con otras palabras o{' '}
                    <Link href="/" scroll={false}>
                        quita los filtros
                    </Link>
                    .
                </EstadoVacio>
            );
        }
        if (filtros.pagina > 1) {
            return (
                <EstadoVacio titulo="Esta página no tiene libros">
                    <Link href="/">Volver a la primera página</Link>
                </EstadoVacio>
            );
        }
        return <EstadoVacio titulo="Aún no hay libros en el catálogo">Vuelve pronto.</EstadoVacio>;
    }

    const primero = libros[0];
    // En el inicio hay filas encima: el catálogo necesita su propio título.
    const conTitulo = esInicio(filtros);
    return (
        <>
            {conTitulo ? <h2 className="mb-2 text-2xl font-semibold">Todos los libros</h2> : null}
            {/* role="status": el lector de pantalla anuncia el total cuando cambian los filtros. */}
            <p role="status" className="mb-4">
                {conFiltros
                    ? pluralizar(paginacion.total, 'libro encontrado', 'libros encontrados')
                    : pluralizar(paginacion.total, 'libro', 'libros')}
                {filtros.autorId && primero ? ` de ${primero.autor}` : null}
            </p>
            <ListaLibros libros={libros} accion={accion} nivel={conTitulo ? 'h3' : 'h2'} />
            <Paginacion
                pagina={paginacion.pagina}
                totalPaginas={paginacion.totalPaginas}
                hrefPagina={(pagina) => hrefCatalogo(filtros, { pagina })}
            />
        </>
    );
}
