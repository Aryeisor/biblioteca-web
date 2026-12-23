'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { ReactNode } from 'react';
import type { Resena, ResenaEntrada } from '@/shared/api/tipos';
import { CampoArea } from '@/shared/forms/campo-area';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { palabraPlural } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { esquemaResena, LARGO_MAXIMO, type DatosResena } from '../schemas';

const PUNTUACIONES = ['1', '2', '3', '4', '5'] as const;

interface Props {
    /** La reseña que se edita, o null si es nueva. */
    resena: Resena | null;
    alGuardar: (datos: ResenaEntrada) => Promise<void>;
    /** Botones extra junto al de guardar (borrar). */
    acciones?: ReactNode;
}

export function FormularioResena({ resena, alGuardar, acciones }: Props) {
    const [error, setError] = useState<string | null>(null);
    const idError = useId();
    const {
        register,
        handleSubmit,
        control,
        setError: setErrorCampo,
        formState: { errors, isSubmitting },
    } = useForm<DatosResena>({
        resolver: zodResolver(esquemaResena),
        defaultValues: {
            puntuacion: resena
                ? (String(resena.puntuacion) as DatosResena['puntuacion'])
                : undefined,
            texto: resena?.texto ?? '',
        },
    });

    const escritos = useWatch({ control, name: 'texto' }).length;

    async function alEnviar({ puntuacion, texto }: DatosResena) {
        setError(null);
        try {
            // PUT reemplaza la reseña completa: texto vacío la deja sin comentario.
            await alGuardar({ puntuacion: Number(puntuacion), texto: texto.trim() || null });
        } catch (e) {
            if (e instanceof ErrorApi && e.code === 'VALIDACION_FALLIDA') {
                setError(
                    aplicarErroresApi(e, setErrorCampo, ['puntuacion', 'texto']) ?? mensajeError(e),
                );
                return;
            }
            setError(mensajeError(e));
        }
    }

    return (
        <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex w-full flex-col gap-4">
            {error ? <Aviso tipo="error">{error}</Aviso> : null}
            <fieldset aria-describedby={errors.puntuacion ? idError : undefined}>
                <legend className="font-medium">Tu puntuación</legend>
                <div className="flex flex-wrap gap-2">
                    {PUNTUACIONES.map((valor) => (
                        <label
                            key={valor}
                            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border-strong px-3 has-checked:bg-primary has-checked:text-primary-foreground has-checked:[&_svg]:fill-current has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
                        >
                            <input
                                type="radio"
                                value={valor}
                                className="sr-only"
                                {...register('puntuacion')}
                            />
                            <span aria-hidden>{valor}</span>
                            <Star aria-hidden className="size-4" />
                            <span className="sr-only">
                                {valor} {palabraPlural(Number(valor), 'estrella', 'estrellas')}
                            </span>
                        </label>
                    ))}
                </div>
                {errors.puntuacion ? (
                    <p id={idError} className="mt-1 text-sm text-danger-strong">
                        {errors.puntuacion.message}
                    </p>
                ) : null}
            </fieldset>
            <CampoArea
                etiqueta="Comentario (opcional)"
                ayuda={`${escritos} de ${LARGO_MAXIMO} caracteres.`}
                rows={5}
                className="resize-none"
                error={errors.texto?.message}
                {...register('texto')}
            />
            <div className="flex flex-wrap items-center gap-3">
                <Boton type="submit" cargando={isSubmitting}>
                    {isSubmitting ? 'Guardando…' : resena ? 'Actualizar reseña' : 'Publicar reseña'}
                </Boton>
                {acciones}
            </div>
        </form>
    );
}
