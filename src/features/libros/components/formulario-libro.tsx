'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Selector } from '@/shared/forms/selector';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoFormulario } from '@/shared/ui/dialogo-formulario';
import { useAutoresParaSelector, useGuardarLibro } from '../queries';
import { esquemaLibro, type DatosLibro } from '../schemas';

interface Props {
    /** null = crear; un libro = editar. */
    libro: Libro | null;
    disparador: ReactNode;
    alGuardar: (texto: string) => Promise<void>;
}

function valoresDe(libro: Libro | null): DatosLibro {
    return {
        titulo: libro?.titulo ?? '',
        isbn: libro?.isbn ?? '',
        autorId: libro?.autor_id ?? 0,
        stock: libro?.stock ?? 0,
    };
}

/** Crear y editar libro. Al editar se envían los cuatro campos: PUT reemplaza el libro completo. */
export function FormularioLibro({ libro, disparador, alGuardar }: Props) {
    const [abierto, setAbierto] = useState(false);
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
    const autores = useAutoresParaSelector(abierto);
    const guardar = useGuardarLibro();
    const id = useId();

    const {
        register,
        control,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<DatosLibro>({
        resolver: zodResolver(esquemaLibro),
        mode: 'onTouched',
        defaultValues: valoresDe(libro),
    });

    async function alEnviar(datos: DatosLibro) {
        setErrorGeneral(null);
        try {
            const resultado = await guardar.mutateAsync({
                id: libro?.id ?? null,
                datos: { ...datos, isbn: datos.isbn || null },
            });
            setAbierto(false);
            await alGuardar(
                libro
                    ? `«${resultado.titulo}» actualizado.`
                    : `«${resultado.titulo}» agregado al catálogo.`,
            );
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
        <DialogoFormulario
            abierto={abierto}
            alCambiarAbierto={(siguiente) => {
                setAbierto(siguiente);
                if (siguiente) {
                    reset(valoresDe(libro));
                    setErrorGeneral(null);
                }
            }}
            disparador={disparador}
            titulo={libro ? `Editar «${libro.titulo}»` : 'Agregar libro'}
            bloqueado={isSubmitting}
        >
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
                                    aria-describedby={
                                        errors.autorId ? `${id}-autor-error` : undefined
                                    }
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

                <Boton type="submit" className="self-end" cargando={isSubmitting}>
                    {isSubmitting ? 'Guardando…' : libro ? 'Guardar cambios' : 'Agregar libro'}
                </Boton>
            </form>
        </DialogoFormulario>
    );
}
