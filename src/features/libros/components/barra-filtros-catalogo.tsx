'use client';

import {
    ArrowDownAZ,
    ArrowDownZA,
    BookCopy,
    CircleCheck,
    CircleMinus,
    Library,
    ListOrdered,
    Tag,
    UserRound,
    X,
    type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useId, useMemo, useTransition } from 'react';
import type { Genero } from '@/shared/api/tipos';
import { cn } from '@/shared/lib/cn';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { Selector } from '@/shared/forms/selector';
import {
    DISPONIBILIDADES,
    hayFiltros,
    hrefCatalogo,
    leerFiltros,
    ORDENES,
    type ClaveOrden,
    type FiltrosCatalogo,
} from '../filtros-catalogo';

// Los iconos son parte de la interfaz: viven aquí y no en filtros-catalogo.ts (funciones puras).
// Disponibilidad repite los iconos de las píldoras de las tarjetas.
const ICONOS_DISPONIBILIDAD: Record<keyof typeof DISPONIBILIDADES, LucideIcon> = {
    todos: Library,
    true: CircleCheck,
    false: CircleMinus,
};
const ICONOS_ORDEN: Record<ClaveOrden, LucideIcon> = {
    catalogo: ListOrdered,
    'titulo-asc': ArrowDownAZ,
    'titulo-desc': ArrowDownZA,
    'autor-asc': UserRound,
    'stock-desc': BookCopy,
};

const OPCIONES_DISPONIBILIDAD = Object.entries(DISPONIBILIDADES).map(([valor, etiqueta]) => ({
    valor,
    etiqueta,
    icono: ICONOS_DISPONIBILIDAD[valor as keyof typeof DISPONIBILIDADES],
}));
const OPCIONES_ORDEN = Object.entries(ORDENES).map(([valor, { etiqueta }]) => ({
    valor,
    etiqueta,
    icono: ICONOS_ORDEN[valor as ClaveOrden],
}));

interface Props {
    generos: Genero[];
}

/** Barra de búsqueda, disponibilidad, género y orden. Cada cambio actualiza la URL; el servidor filtra. */
export function BarraFiltrosCatalogo({ generos }: Props) {
    const router = useRouter();
    const parametros = useSearchParams();
    const filtros = useMemo(() => leerFiltros(parametros), [parametros]);
    const [pendiente, iniciarTransicion] = useTransition();
    const id = useId();

    const navegar = useCallback(
        (cambios: Partial<FiltrosCatalogo>) => {
            // replace: cada letra no debe crear una entrada en el historial del navegador.
            iniciarTransicion(() => {
                router.replace(hrefCatalogo(filtros, cambios), { scroll: false });
            });
        },
        [router, filtros],
    );

    // shortcut: un Selector basta mientras la lista siga cerrada y corta; con decenas, usar combobox con búsqueda.
    const opcionesGenero = useMemo(
        () => [
            { valor: 'todos', etiqueta: 'Todos los géneros', icono: Library },
            ...generos.map((g) => ({ valor: String(g.id), etiqueta: g.nombre, icono: Tag })),
        ],
        [generos],
    );
    const hayGeneros = generos.length > 0;
    // Un ?genero= que ya no existe se muestra como "todos" en vez de un selector vacío.
    const generoActual = generos.some((g) => g.id === filtros.genero)
        ? String(filtros.genero)
        : 'todos';

    const buscar = useCallback((q: string) => navegar({ q }), [navegar]);

    return (
        <form
            role="search"
            aria-label="Buscar en el catálogo"
            aria-busy={pendiente}
            onSubmit={(evento) => evento.preventDefault()}
            className={cn(
                'mb-6 grid gap-4 sm:items-end',
                hayGeneros
                    ? 'sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]'
                    : 'sm:grid-cols-[1fr_auto_auto]',
            )}
        >
            <div className={hayGeneros ? 'sm:col-span-2 lg:col-span-1' : undefined}>
                <CampoBusqueda
                    id={`${id}-q`}
                    etiqueta="Buscar"
                    placeholder="Título, autor o ISBN"
                    valor={filtros.q}
                    alBuscar={buscar}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-disponible`} className="font-medium">
                    Disponibilidad
                </label>
                <Selector
                    id={`${id}-disponible`}
                    valor={filtros.disponible ?? 'todos'}
                    opciones={OPCIONES_DISPONIBILIDAD}
                    alCambiar={(valor) =>
                        navegar({
                            disponible: valor === 'true' || valor === 'false' ? valor : null,
                        })
                    }
                    className={hayGeneros ? 'lg:w-52' : 'sm:w-52'}
                />
            </div>

            {hayGeneros ? (
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={`${id}-genero`} className="font-medium">
                        Género
                    </label>
                    <Selector
                        id={`${id}-genero`}
                        valor={generoActual}
                        opciones={opcionesGenero}
                        alCambiar={(valor) =>
                            navegar({ genero: valor === 'todos' ? null : Number(valor) })
                        }
                        className="lg:w-56"
                    />
                </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-orden`} className="font-medium">
                    Ordenar por
                </label>
                <Selector
                    id={`${id}-orden`}
                    valor={filtros.orden}
                    opciones={OPCIONES_ORDEN}
                    alCambiar={(valor) => navegar({ orden: valor as ClaveOrden })}
                    className={hayGeneros ? 'lg:w-64' : 'sm:w-64'}
                />
            </div>

            {hayFiltros(filtros) ? (
                <Link
                    href="/"
                    scroll={false}
                    className="inline-flex min-h-11 items-center gap-1.5 justify-self-start text-sm sm:col-span-full"
                >
                    <X aria-hidden className="size-4" />
                    Limpiar filtros
                </Link>
            ) : null}
        </form>
    );
}
