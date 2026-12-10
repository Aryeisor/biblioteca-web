'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoFormulario } from '@/shared/ui/dialogo-formulario';
import { useActualizarStock } from '../queries';
import { esquemaStock, type DatosStock } from '../schemas';

/** "Actualizar ejemplares" (PATCH): solo el total, sin tocar el resto del libro (ux-ui.md, 6). */
export function DialogoStock({
    libro,
    alGuardar,
}: {
    libro: Libro;
    alGuardar: (texto: string) => Promise<void>;
}) {
    const [abierto, setAbierto] = useState(false);
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
    const actualizar = useActualizarStock();
    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<DatosStock>({
        resolver: zodResolver(esquemaStock),
        mode: 'onTouched',
        defaultValues: { stock: libro.stock },
    });

    async function alEnviar({ stock }: DatosStock) {
        setErrorGeneral(null);
        try {
            await actualizar.mutateAsync({ id: libro.id, stock });
            setAbierto(false);
            await alGuardar(
                `«${libro.titulo}» ahora tiene ${stock} ${stock === 1 ? 'ejemplar disponible' : 'ejemplares disponibles'}.`,
            );
        } catch (error) {
            const general = aplicarErroresApi(error, setError, ['stock']);
            if (error instanceof ErrorApi && error.code === 'VALIDACION_FALLIDA') {
                setErrorGeneral(general);
                return;
            }
            setErrorGeneral(mensajeError(error));
        }
    }

    return (
        <DialogoFormulario
            abierto={abierto}
            alCambiarAbierto={(siguiente) => {
                setAbierto(siguiente);
                if (siguiente) {
                    reset({ stock: libro.stock });
                    setErrorGeneral(null);
                }
            }}
            disparador={
                <Boton variante="secundario">
                    Ejemplares<span className="sr-only"> de «{libro.titulo}»</span>
                </Boton>
            }
            titulo={`Ejemplares de «${libro.titulo}»`}
            descripcion="Escribe el total de ejemplares disponibles ahora, no cuántos agregar."
            bloqueado={isSubmitting}
        >
            <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
                {errorGeneral ? <Aviso tipo="error">{errorGeneral}</Aviso> : null}
                <CampoTexto
                    etiqueta="Ejemplares disponibles"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    error={errors.stock?.message}
                    {...register('stock', { valueAsNumber: true })}
                />
                <Boton type="submit" className="self-end" cargando={isSubmitting}>
                    {isSubmitting ? 'Guardando…' : 'Actualizar ejemplares'}
                </Boton>
            </form>
        </DialogoFormulario>
    );
}
