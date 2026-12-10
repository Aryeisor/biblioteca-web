'use client';

import {
    ArrowDownAZ,
    ArrowDownZA,
    BookCopy,
    CircleCheck,
    CircleMinus,
    Library,
    ListOrdered,
    Search,
    UserRound,
    X,
    type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useState, useTransition } from 'react';
import { estilosControl } from '@/shared/forms/estilos';
import { Selector } from '@/shared/forms/selector';
import { cn } from '@/shared/lib/cn';
import {
    DISPONIBILIDADES,
    hayFiltros,
    hrefCatalogo,
    leerFiltros,
    ORDENES,
    type ClaveOrden,
    type FiltrosCatalogo,
} from '../filtros-catalogo';

const ESPERA_BUSQUEDA_MS = 300;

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

/** Barra de búsqueda, disponibilidad y orden. Cada cambio actualiza la URL; el servidor filtra. */
export function BarraFiltrosCatalogo() {
    const router = useRouter();
    const parametros = useSearchParams();
    const filtros = useMemo(() => leerFiltros(parametros), [parametros]);
    const [pendiente, iniciarTransicion] = useTransition();
    const id = useId();

    // Texto que se está escribiendo vs. el último que se envió a la URL.
    const [texto, setTexto] = useState(filtros.q);
    const [enviado, setEnviado] = useState(filtros.q);
    // Si la URL cambia desde fuera (por ejemplo "Limpiar filtros"), la caja se actualiza.
    // Patrón de React "ajustar el estado durante el render", sin efecto.
    const [qPrevio, setQPrevio] = useState(filtros.q);
    if (filtros.q !== qPrevio) {
        setQPrevio(filtros.q);
        if (filtros.q !== enviado) {
            setTexto(filtros.q);
            setEnviado(filtros.q);
        }
    }

    const navegar = useCallback(
        (cambios: Partial<FiltrosCatalogo>) => {
            // replace: cada letra no debe crear una entrada en el historial del navegador.
            iniciarTransicion(() => {
                router.replace(hrefCatalogo(filtros, cambios), { scroll: false });
            });
        },
        [router, filtros],
    );

    // Busca cuando la persona deja de escribir ~300 ms (ux-ui.md, sección 5).
    useEffect(() => {
        const valor = texto.trim();
        if (valor === enviado) return;
        const temporizador = setTimeout(() => {
            setEnviado(valor);
            navegar({ q: valor });
        }, ESPERA_BUSQUEDA_MS);
        return () => clearTimeout(temporizador);
    }, [texto, enviado, navegar]);

    return (
        <form
            role="search"
            aria-label="Buscar en el catálogo"
            aria-busy={pendiente}
            onSubmit={(evento) => {
                evento.preventDefault();
                const valor = texto.trim();
                setEnviado(valor);
                navegar({ q: valor });
            }}
            className="mb-6 grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end"
        >
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-q`} className="font-medium">
                    Buscar
                </label>
                <div className="relative">
                    <Search
                        aria-hidden
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <input
                        id={`${id}-q`}
                        type="search"
                        value={texto}
                        onChange={(evento) => setTexto(evento.target.value)}
                        placeholder="Título, autor o ISBN"
                        maxLength={100}
                        className={cn(estilosControl, 'pl-9')}
                    />
                </div>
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
                    className="sm:w-52"
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-orden`} className="font-medium">
                    Ordenar por
                </label>
                <Selector
                    id={`${id}-orden`}
                    valor={filtros.orden}
                    opciones={OPCIONES_ORDEN}
                    alCambiar={(valor) => navegar({ orden: valor as ClaveOrden })}
                    className="sm:w-64"
                />
            </div>

            {hayFiltros(filtros) ? (
                <Link
                    href="/"
                    scroll={false}
                    className="inline-flex min-h-11 items-center gap-1.5 justify-self-start text-sm sm:col-span-3"
                >
                    <X aria-hidden className="size-4" />
                    Limpiar filtros
                </Link>
            ) : null}
        </form>
    );
}
