'use client';

import { CircleAlert } from 'lucide-react';
import { useId } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Genero } from '@/shared/api/tipos';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { useGeneros } from '../queries';

export const MAXIMO_GENEROS = 10;

interface Props {
    seleccionados: number[];
    alCambiar: (ids: number[]) => void;
    error?: string | undefined;
}

/**
 * Géneros del libro como casillas.
 * shortcut: la lista es cerrada (10 géneros, sin CRUD); si crece de ~15, pasar a un selector múltiple con búsqueda.
 * Si la lista no carga NO se bloquea el guardado: los `generoIds` actuales vienen del libro.
 */
export function CasillasGeneros({ seleccionados, alCambiar, error }: Props) {
    const generos = useGeneros();
    const id = useId();

    if (generos.isPending) {
        return (
            <p role="status" className="text-muted-foreground">
                Cargando géneros…
            </p>
        );
    }
    if (generos.isError) {
        return (
            <div className="flex flex-col items-start gap-3">
                <Aviso tipo="error">
                    No pudimos cargar los géneros. {mensajeError(generos.error)}
                </Aviso>
                <Boton variante="secundario" onClick={() => void generos.refetch()}>
                    Reintentar
                </Boton>
            </div>
        );
    }
    // Estado vacío: sin géneros no hay nada que elegir, el grupo no se muestra.
    if (generos.data.data.length === 0) return null;

    const alLimite = seleccionados.length >= MAXIMO_GENEROS;
    const alternar = (genero: Genero, marcado: boolean) =>
        alCambiar(
            marcado ? [...seleccionados, genero.id] : seleccionados.filter((s) => s !== genero.id),
        );

    return (
        <fieldset
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="flex flex-col gap-1.5"
        >
            <legend className="mb-1.5 font-medium">Géneros (máximo {MAXIMO_GENEROS})</legend>
            <div className="grid gap-x-4 sm:grid-cols-2">
                {generos.data.data.map((genero) => {
                    const marcado = seleccionados.includes(genero.id);
                    return (
                        <label key={genero.id} className="flex min-h-11 items-center gap-2">
                            <input
                                type="checkbox"
                                checked={marcado}
                                disabled={alLimite && !marcado}
                                onChange={(e) => alternar(genero, e.target.checked)}
                                className="size-5 accent-primary"
                            />
                            {genero.nombre}
                        </label>
                    );
                })}
            </div>
            {alLimite ? (
                <p role="status" className="text-sm text-muted-foreground">
                    Elegiste el máximo de {MAXIMO_GENEROS} géneros. Quita uno para elegir otro.
                </p>
            ) : null}
            {error ? (
                <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm text-destructive">
                    <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {error}
                </p>
            ) : null}
        </fieldset>
    );
}
