import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ErrorApi } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { obtenerLibro } from '../api.servidor';
import { DisponibilidadLibro } from './disponibilidad-libro';
import { PortadaLibro } from '@/shared/ui/portada-libro';

/** Convierte el segmento de la URL en id válido para la API (entero de 1 a 2147483647). */
export function idDesdeParametro(valor: string): number | null {
    if (!/^\d+$/.test(valor)) return null;
    const id = Number(valor);
    return id >= 1 && id <= 2_147_483_647 ? id : null;
}

export async function cargarLibro(valor: string): Promise<Libro | null> {
    const id = idDesdeParametro(valor);
    if (id === null) return null;
    try {
        return await obtenerLibro(id);
    } catch (error) {
        if (error instanceof ErrorApi && error.status === 404) return null;
        throw error; // otro error: lo atrapa error.tsx
    }
}

interface Props {
    params: Promise<{ id: string }>;
    /** Lo que va debajo de la disponibilidad (la acción de préstamo). La compone la página. */
    accion: (libro: Libro) => ReactNode;
}

export async function DetalleLibro({ params, accion }: Props) {
    const libro = await cargarLibro((await params).id);
    if (!libro) notFound();

    return (
        <article className="flex flex-col gap-8 sm:flex-row sm:items-start">
            <PortadaLibro
                id={libro.id}
                titulo={libro.titulo}
                className="w-40 text-6xl sm:w-56 sm:text-7xl"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-6">
                <h1 className="text-[2rem] font-semibold sm:text-[2.5rem]">{libro.titulo}</h1>
                {/* Lista de descripción: cada dato con su nombre, también para el lector de pantalla. */}
                <dl className="grid grid-cols-[8.5rem_1fr] items-center gap-x-4 gap-y-3">
                    <dt className="text-muted-foreground">Autor</dt>
                    <dd>
                        <Link href={`/?autorId=${libro.autor_id}`}>{libro.autor}</Link>
                    </dd>
                    {libro.isbn ? (
                        <>
                            <dt className="text-muted-foreground">ISBN</dt>
                            <dd className="font-mono text-sm">{libro.isbn}</dd>
                        </>
                    ) : null}
                    <dt className="text-muted-foreground">Disponibilidad</dt>
                    <dd>
                        <DisponibilidadLibro stock={libro.stock} />
                    </dd>
                </dl>
                <div>{accion(libro)}</div>
            </div>
        </article>
    );
}

export function VolverAlCatalogo() {
    return (
        <Link href="/" className="mb-6 inline-flex min-h-11 items-center gap-1.5">
            <ArrowLeft aria-hidden className="size-4" />
            Volver al catálogo
        </Link>
    );
}
