'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { LibroDetalle, LibroEntrada } from '@/shared/api/tipos';
import { CampoArea } from '@/shared/forms/campo-area';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Selector } from '@/shared/forms/selector';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import type { useAutoresParaSelector } from '../queries';
import { esquemaLibro, type DatosLibro } from '../schemas';
import { CasillasGeneros } from './casillas-generos';

interface Props {
    /** null = crear; un libro COMPLETO = editar (la fila de la lista no trae la descripción). */
    libro: LibroDetalle | null;
    autores: ReturnType<typeof useAutoresParaSelector>;
    guardar: (datos: LibroEntrada) => Promise<LibroDetalle>;
    alTerminar: (guardado: LibroDetalle) => Promise<void>;
}

function valoresDe(libro: LibroDetalle | null): DatosLibro {
    return {
        titulo: libro?.titulo ?? '',
        isbn: libro?.isbn ?? '',
        autorId: libro?.autor_id ?? 0,
        stock: libro?.stock ?? 0,
        descripcion: libro?.descripcion ?? '',
        generoIds: libro?.generos.map((g) => g.id) ?? [],
    };
}

/**
 * Los campos del formulario. Se monta solo cuando el libro ya llegó, así `defaultValues` nace
 * completo y no hace falta `reset`. PUT envía siempre `descripcion` y `generoIds`: el resultado no
 * depende de lo que la API haga con un campo ausente.
 */
export function CamposLibro({ libro, autores, guardar, alTerminar }: Props) {
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
    const id = useId();

    const {
        register,
        control,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<DatosLibro>({
        resolver: zodResolver(esquemaLibro),
        mode: 'onTouched',
        defaultValues: valoresDe(libro),
    });

    async function alEnviar(datos: DatosLibro) {
        setErrorGeneral(null);
        try {
            const resultado = await guardar({
                ...datos,
                isbn: datos.isbn || null,
                descripcion: datos.descripcion || null,
            });
            await alTerminar(resultado);
        } catch (error) {
            if (error instanceof ErrorApi && error.code === 'REGISTRO_DUPLICADO') {
                setError(
                    'isbn',
                    { message: 'Ya existe un libro con ese ISBN.' },
                    { shouldFocus: true },
                );
                return;
            }
            const general = aplicarErroresApi(error, setError, [
                'titulo',
                'isbn',
                'autorId',
                'stock',
                'descripcion',
                'generoIds',
            ]);
            if (error instanceof ErrorApi && error.code === 'VALIDACION_FALLIDA') {
                setErrorGeneral(general);
                return;
            }
            setErrorGeneral(mensajeError(error));
        }
    }

    const opcionesAutores = (autores.data?.data ?? []).map((a) => ({
        valor: String(a.id),
        etiqueta: a.nombre,
    }));

    return (
        <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
            {errorGeneral ? <Aviso tipo="error">{errorGeneral}</Aviso> : null}
            <CampoTexto
                etiqueta="Título"
                autoComplete="off"
                error={errors.titulo?.message}
                {...register('titulo')}
            />

            <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-autor`} className="font-medium">
                    Autor
                </label>
                {autores.isError ? (
                    <Aviso tipo="error">
                        No pudimos cargar los autores. {mensajeError(autores.error)}
                    </Aviso>
                ) : (
                    <Controller
                        control={control}
                        name="autorId"
                        render={({ field }) => (
                            <Selector
                                id={`${id}-autor`}
                                valor={field.value ? String(field.value) : ''}
                                opciones={opcionesAutores}
                                alCambiar={(valor) => field.onChange(Number(valor))}
                                placeholder={
                                    autores.isPending ? 'Cargando autores…' : 'Elige un autor'
                                }
                                aria-invalid={errors.autorId ? true : undefined}
                                aria-describedby={errors.autorId ? `${id}-autor-error` : undefined}
                            />
                        )}
                    />
                )}
                {errors.autorId ? (
                    <p id={`${id}-autor-error`} className="text-sm text-destructive">
                        {errors.autorId.message}
                    </p>
                ) : null}
            </div>

            <CampoTexto
                etiqueta="ISBN (opcional)"
                autoComplete="off"
                className="font-mono"
                error={errors.isbn?.message}
                {...register('isbn')}
            />
            <CampoTexto
                etiqueta="Ejemplares disponibles"
                type="number"
                inputMode="numeric"
                min={0}
                error={errors.stock?.message}
                {...register('stock', { valueAsNumber: true })}
            />
            <CampoArea
                etiqueta="Descripción (opcional)"
                ayuda="Texto plano, máximo 2000 caracteres."
                error={errors.descripcion?.message}
                {...register('descripcion')}
            />
            <Controller
                control={control}
                name="generoIds"
                render={({ field }) => (
                    <CasillasGeneros
                        seleccionados={field.value}
                        alCambiar={field.onChange}
                        error={errors.generoIds?.message}
                    />
                )}
            />

            <Boton type="submit" className="self-end" cargando={isSubmitting}>
                {isSubmitting ? 'Guardando…' : libro ? 'Guardar cambios' : 'Agregar libro'}
            </Boton>
        </form>
    );
}
