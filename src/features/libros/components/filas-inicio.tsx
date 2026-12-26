import { ArrowDown } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import type { Libro } from '@/shared/api/tipos';
import {
    listarGeneros,
    listarLibrosDeGenero,
    listarPopulares,
    listarRecientes,
} from '../api.servidor';
import { esInicio, hrefGenero, leerFiltros } from '../filtros-catalogo';
import { generosDestacados, repartirSinRepetir } from '../generos-destacados';
import { EsqueletoFila, FilaLibros } from './fila-libros';

/** Cada género es una petición más: por eso son pocos. */
const FILAS_DE_GENERO = 3;
/** Una línea de la rejilla en escritorio. */
const LIBROS_POR_FILA = 3;
/** Con un solo libro nuevo, un género no tiene fila. */
const MINIMO_POR_GENERO = 2;
/** Aunque las otras filas usen todos los suyos, a cada género le quedan libros para la propia. */
const LIBROS_A_PEDIR = LIBROS_POR_FILA * (FILAS_DE_GENERO + 1);

type Accion = (libro: Libro) => ReactNode;

interface Props {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
    accion: Accion;
    /** Id del catálogo, para saltarse las filas (son muchas paradas de Tab). */
    idCatalogo: string;
    /** Lo primero que se ve (mis préstamos). Lo compone la página: es de otra feature. */
    aviso: ReactNode;
    /** Filas de otras features (Tus favoritos). Las compone la página. */
    children: ReactNode;
}

/**
 * Filas del inicio. Solo sin filtros: quien busca quiere resultados, no sugerencias.
 * «Más leídos», «Recién agregados» y los géneros tienen su propio Suspense y son opcionales: si una fila falla o está
 * vacía no se muestra, y el catálogo sigue abajo.
 */
export async function FilasInicio({ searchParams, accion, idCatalogo, aviso, children }: Props) {
    if (!esInicio(leerFiltros(await searchParams))) return null;

    return (
        <div className="mb-10 flex flex-col gap-8">
            {aviso}
            <a
                href={`#${idCatalogo}`}
                className="-mb-6 inline-flex min-h-11 items-center gap-1.5 self-start"
            >
                <ArrowDown aria-hidden className="size-4" />
                Ir a todos los libros
            </a>
            <Suspense fallback={<EsqueletoFila />}>
                <FilaPopulares accion={accion} />
            </Suspense>
            <Suspense fallback={<EsqueletoFila />}>
                <FilaRecientes accion={accion} />
            </Suspense>
            {/* Un esqueleto por género: con uno solo, lo de abajo saltaría al conocerlos. */}
            <Suspense
                fallback={Array.from({ length: FILAS_DE_GENERO }, (_, i) => (
                    <EsqueletoFila key={i} />
                ))}
            >
                <FilasDeGenero accion={accion} />
            </Suspense>
            {children}
        </div>
    );
}

async function FilaPopulares({ accion }: { accion: Accion }) {
    const libros = (await leerPopulares()).slice(0, LIBROS_POR_FILA);
    if (libros.length === 0) return null;
    return <FilaLibros titulo="Más leídos" libros={libros} accion={accion} />;
}

/** Puede repetir libros de otras filas: siempre dice cuáles son los últimos de verdad. */
async function FilaRecientes({ accion }: { accion: Accion }) {
    const libros = await listarRecientes(LIBROS_POR_FILA).catch(() => []);
    if (libros.length === 0) return null;
    return (
        <FilaLibros
            titulo="Recién agregados"
            libros={libros}
            accion={accion}
            verTodos={{
                href: '/recientes',
                texto: 'Ver más',
                nombre: 'Ver más libros recién agregados',
            }}
        />
    );
}

/** Los géneros se leen a la vez y se dibujan juntos: cada uno depende de los libros del anterior. */
async function FilasDeGenero({ accion }: { accion: Accion }) {
    // Sin petición extra: leerPopulares() es la misma lectura en caché de la fila de arriba.
    const [populares, todos] = await Promise.all([
        leerPopulares(),
        listarGeneros().catch(() => []),
    ]);
    const generos = generosDestacados(populares, todos, FILAS_DE_GENERO, MINIMO_POR_GENERO);
    const libros = await Promise.all(
        generos.map(({ id }) => listarLibrosDeGenero(id, LIBROS_A_PEDIR).catch(() => [])),
    );
    const reparto = repartirSinRepetir(
        libros,
        populares.slice(0, LIBROS_POR_FILA),
        LIBROS_POR_FILA,
    );

    return generos.map((genero, i) => {
        const propios = reparto[i] ?? [];
        if (propios.length < MINIMO_POR_GENERO) return null;
        return (
            <FilaLibros
                key={genero.id}
                titulo={genero.nombre}
                libros={propios}
                accion={accion}
                verTodos={{
                    href: hrefGenero(genero.id),
                    nombre: `Ver todos los libros de ${genero.nombre}`,
                }}
            />
        );
    });
}

const leerPopulares = () => listarPopulares().catch(() => []);
