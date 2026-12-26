'use client';

import { useId, useState, type ReactNode } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { Aviso } from '@/shared/ui/aviso';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { PortadaLibro } from '@/shared/ui/portada-libro';
import { useBuscarLibrosDisponibles } from '../queries';
import { DisponibilidadLibro } from './disponibilidad-libro';

interface Props {
    /** Lo que va a la derecha de cada libro (el botón de prestar). Lo pone quien compone. */
    accion: (libro: Libro) => ReactNode;
}

/** Buscador de libros con ejemplares. No sabe nada de préstamos: la acción llega de afuera. */
export function BuscadorLibros({ accion }: Props) {
    const [q, setQ] = useState('');
    const resultado = useBuscarLibrosDisponibles(q);
    const id = useId();
    const lista = resultado.data?.data ?? [];

    return (
        <div className="flex flex-col gap-4">
            <form
                role="search"
                aria-label="Buscar libro disponible"
                onSubmit={(e) => e.preventDefault()}
            >
                <CampoBusqueda
                    id={`${id}-q`}
                    etiqueta="Buscar libro disponible"
                    placeholder="Título, autor o ISBN"
                    valor={q}
                    alBuscar={setQ}
                />
            </form>

            {q === '' ? null : resultado.isPending ? (
                <div role="status" className="flex flex-col gap-2">
                    <span className="sr-only">Buscando libros</span>
                    <Esqueleto className="h-20 w-full" />
                </div>
            ) : resultado.isError ? (
                <Aviso tipo="error">{mensajeError(resultado.error)}</Aviso>
            ) : lista.length === 0 ? (
                <EstadoVacio titulo="No hay libros disponibles con esa búsqueda">
                    Prueba con otro título o autor.
                </EstadoVacio>
            ) : (
                <ul className="flex flex-col gap-2" aria-busy={resultado.isFetching}>
                    {lista.map((libro) => (
                        <li
                            key={libro.id}
                            className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground"
                        >
                            <PortadaLibro
                                id={libro.id}
                                titulo={libro.titulo}
                                portada={libro.portada}
                                className="w-10 text-lg"
                            />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-semibold">{libro.titulo}</span>
                                <span className="block truncate text-sm text-muted-foreground">
                                    {libro.autor}
                                </span>
                                <span className="mt-1 block">
                                    <DisponibilidadLibro stock={libro.stock} />
                                </span>
                            </span>
                            {accion(libro)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
