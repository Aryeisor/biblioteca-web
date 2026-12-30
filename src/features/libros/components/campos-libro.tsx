'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { LibroDetalle, LibroEntrada } from '@/shared/api/tipos';
import { CampoArea } from '@/shared/forms/campo-area';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { esquemaLibro, type DatosLibro } from '../schemas';
import { CampoAutor } from './campo-autor';
import { CasillasGeneros } from './casillas-generos';

interface Props {
    /** null = crear; un libro COMPLETO = editar (la fila de la lista no trae la descripción). */
    libro: LibroDetalle | null;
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
 * completo y no hace falta `reset`. Los ejemplares solo se piden al crear: al editar se cambian en
 * su propio diálogo, porque un préstamo los mueve mientras este formulario está abierto.
 */
export function CamposLibro({ libro, guardar, alTerminar }: Props) {
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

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
                // undefined no viaja en el JSON: la API conserva los ejemplares que haya en ese momento.
                stock: libro ? undefined : datos.stock,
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

    return (
        <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
            {errorGeneral ? <Aviso tipo="error">{errorGeneral}</Aviso> : null}
            <CampoTexto
                etiqueta="Título"
                autoComplete="off"
                error={errors.titulo?.message}
                {...register('titulo')}
            />

            <Controller
                control={control}
                name="autorId"
                render={({ field }) => (
                    <CampoAutor
                        inicial={libro ? { id: libro.autor_id, nombre: libro.autor } : null}
                        alCambiar={field.onChange}
                        error={errors.autorId?.message}
                        ref={field.ref}
                    />
                )}
            />

            <CampoTexto
                etiqueta="ISBN (opcional)"
                autoComplete="off"
                className="font-mono"
                error={errors.isbn?.message}
                {...register('isbn')}
            />
            {libro ? null : (
                <CampoTexto
                    etiqueta="Ejemplares disponibles"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    error={errors.stock?.message}
                    {...register('stock', { valueAsNumber: true })}
                />
            )}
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
