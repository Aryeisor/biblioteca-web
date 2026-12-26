'use client';

import { CircleAlert } from 'lucide-react';
import { useId, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { flushSync } from 'react-dom';
import { mensajeError } from '@/shared/api/errores';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { useAutoresParaSelector } from '../queries';

interface AutorElegido {
    id: number;
    nombre: string;
}

interface Props {
    /** El autor que ya tiene el libro (al editar). Después manda lo que se elija aquí. */
    inicial: AutorElegido | null;
    alCambiar: (id: number) => void;
    error?: string | undefined;
    /** Para que el formulario enfoque el campo cuando tiene un error. */
    ref?: Ref<{ focus: () => void }>;
}

/**
 * Elige el autor buscándolo en la API. Los resultados son botones y no opciones de radio: con
 * radios, la primera flecha del teclado ya elegiría un autor y cerraría la lista.
 */
export function CampoAutor({ inicial, alCambiar, error, ref }: Props) {
    const [elegido, setElegido] = useState(inicial);
    const [buscando, setBuscando] = useState(inicial === null);
    const [q, setQ] = useState('');
    const autores = useAutoresParaSelector(q);
    const id = useId();
    const idError = `${id}-error`;

    // Hay un solo control principal a la vez: la caja de búsqueda o «Cambiar autor».
    const caja = useRef<HTMLInputElement>(null);
    const cambiar = useRef<HTMLButtonElement>(null);
    const enfocar = () => (caja.current ?? cambiar.current)?.focus();
    useImperativeHandle(ref, () => ({ focus: enfocar }));

    /** El control enfocado desaparece al cambiar de vista: sin esto el foco se perdería. */
    function mostrar(busqueda: boolean, autor = elegido) {
        flushSync(() => {
            setElegido(autor);
            setBuscando(busqueda);
            setQ('');
        });
        enfocar();
    }

    const lista = q === '' ? [] : (autores.data?.data ?? []);
    const total = autores.data?.paginacion.total ?? 0;

    function estado(): string {
        if (q === '' || autores.isLoadingError) return '';
        if (autores.isPending || autores.isPlaceholderData) return 'Buscando autores…';
        if (total === 0) {
            return 'No encontramos autores con esa búsqueda. Revisa el nombre o prueba con una parte.';
        }
        if (total > lista.length) {
            return `Mostramos ${lista.length} de ${total} autores. Escribe más para acotar.`;
        }
        return pluralizar(total, 'autor', 'autores');
    }

    return (
        <fieldset className="flex min-w-0 flex-col gap-1.5">
            <legend className="mb-1.5 font-medium">Autor</legend>
            {buscando ? (
                <div className="flex flex-col gap-3 rounded-md border border-border p-3">
                    {elegido ? (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="min-w-0 wrap-anywhere">
                                Autor actual: <strong>{elegido.nombre}</strong>
                            </p>
                            <Boton variante="secundario" onClick={() => mostrar(false)}>
                                Cancelar
                            </Boton>
                        </div>
                    ) : null}
                    <CampoBusqueda
                        id={`${id}-q`}
                        etiqueta="Buscar autor"
                        placeholder="Nombre del autor"
                        valor={q}
                        alBuscar={setQ}
                        ref={caja}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? idError : undefined}
                    />
                    <p role="status" className="text-sm text-muted-foreground empty:sr-only">
                        {estado()}
                    </p>
                    {q !== '' && autores.isLoadingError ? (
                        <div className="flex flex-col items-start gap-3">
                            <Aviso tipo="error">
                                No pudimos cargar los autores. {mensajeError(autores.error)}
                            </Aviso>
                            <Boton variante="secundario" onClick={() => void autores.refetch()}>
                                Reintentar
                            </Boton>
                        </div>
                    ) : null}
                    {lista.length > 0 ? (
                        <ul
                            aria-label="Autores encontrados"
                            aria-busy={autores.isFetching}
                            className="max-h-64 divide-y divide-border overflow-y-auto rounded-md border border-border"
                        >
                            {lista.map((autor) => (
                                <li key={autor.id}>
                                    {/* Anillo de foco por dentro: la lista tiene desplazamiento y recortaría el normal. */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            alCambiar(autor.id);
                                            mostrar(false, autor);
                                        }}
                                        className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left -outline-offset-2 hover:bg-muted focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
                                    >
                                        <span className="min-w-0 wrap-anywhere">
                                            {autor.nombre}
                                        </span>{' '}
                                        {/* Distingue a dos autores con el mismo nombre: la API los permite. */}
                                        <span className="shrink-0 text-sm text-muted-foreground">
                                            {pluralizar(autor.libros_count, 'libro', 'libros')}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>
            ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="min-w-0 wrap-anywhere">{elegido?.nombre}</p>
                    <Boton
                        ref={cambiar}
                        variante="secundario"
                        aria-describedby={error ? idError : undefined}
                        onClick={() => mostrar(true)}
                    >
                        Cambiar autor
                    </Boton>
                </div>
            )}
            {error ? (
                <p id={idError} className="flex items-start gap-1.5 text-sm text-destructive">
                    <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {error}
                </p>
            ) : null}
        </fieldset>
    );
}
