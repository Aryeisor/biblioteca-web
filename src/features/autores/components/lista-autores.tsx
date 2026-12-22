import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { iniciales } from '@/shared/lib/iniciales';
import { pluralizar } from '@/shared/lib/plural';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { Paginacion } from '@/shared/ui/paginacion';
import { listarAutores } from '../api.servidor';
import { hrefAutores, leerFiltrosAutores } from '../filtros';

interface Props {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function ListaAutores({ searchParams }: Props) {
    const filtros = leerFiltrosAutores(await searchParams);
    const { data: autores, paginacion } = await listarAutores(filtros);

    if (autores.length === 0) {
        if (filtros.q) {
            return (
                <EstadoVacio titulo="No encontramos autores con esa búsqueda">
                    Revisa el nombre o prueba con una parte.{' '}
                    <Link href="/autores" scroll={false}>
                        Limpiar búsqueda
                    </Link>
                </EstadoVacio>
            );
        }
        return <EstadoVacio titulo="Aún no hay autores en el catálogo">Vuelve pronto.</EstadoVacio>;
    }

    return (
        <>
            <p role="status" className="mb-4">
                {filtros.q
                    ? pluralizar(paginacion.total, 'autor encontrado', 'autores encontrados')
                    : pluralizar(paginacion.total, 'autor', 'autores')}
            </p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {autores.map((autor) => (
                    <li key={autor.id}>
                        {/* Toda la tarjeta lleva a sus libros; el enlace real es el nombre. */}
                        <article className="relative flex items-center gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors duration-150 hover:border-border-strong has-[a:focus-visible]:border-ring">
                            <span
                                aria-hidden
                                className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-lg font-semibold text-avatar-foreground"
                            >
                                {iniciales(autor.nombre)}
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="truncate text-lg font-semibold">
                                    <Link
                                        href={`/?autorId=${autor.id}`}
                                        className="text-card-foreground after:absolute after:inset-0 after:rounded-lg focus-visible:shadow-none"
                                    >
                                        {autor.nombre}
                                    </Link>
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {autor.libros_count === 0
                                        ? 'Sin libros todavía'
                                        : pluralizar(autor.libros_count, 'libro', 'libros')}
                                </p>
                            </div>
                            <ArrowRight
                                aria-hidden
                                className="size-5 shrink-0 text-muted-foreground"
                            />
                        </article>
                    </li>
                ))}
            </ul>
            <Paginacion
                pagina={paginacion.pagina}
                totalPaginas={paginacion.totalPaginas}
                hrefPagina={(pagina) => hrefAutores(filtros, { pagina })}
            />
        </>
    );
}
