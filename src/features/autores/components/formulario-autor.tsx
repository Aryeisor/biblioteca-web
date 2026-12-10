'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Autor } from '@/shared/api/tipos';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoFormulario } from '@/shared/ui/dialogo-formulario';
import { useGuardarAutor } from '../queries';
import { esquemaAutor, type DatosAutor } from '../schemas';

interface Props {
    /** null = crear; un autor = editar. */
    autor: Autor | null;
    disparador: ReactNode;
    alGuardar: (texto: string) => Promise<void>;
}

export function FormularioAutor({ autor, disparador, alGuardar }: Props) {
    const [abierto, setAbierto] = useState(false);
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
    const guardar = useGuardarAutor();
    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<DatosAutor>({
        resolver: zodResolver(esquemaAutor),
        mode: 'onTouched',
        defaultValues: { nombre: autor?.nombre ?? '' },
    });

    async function alEnviar(datos: DatosAutor) {
        setErrorGeneral(null);
        try {
            const resultado = await guardar.mutateAsync({
                id: autor?.id ?? null,
                nombre: datos.nombre,
            });
            setAbierto(false);
            await alGuardar(
                autor
                    ? `Autor actualizado: ${resultado.nombre}.`
                    : `Autor agregado: ${resultado.nombre}.`,
            );
        } catch (error) {
            const general = aplicarErroresApi(error, setError, ['nombre']);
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
                    reset({ nombre: autor?.nombre ?? '' });
                    setErrorGeneral(null);
                }
            }}
            disparador={disparador}
            titulo={autor ? `Editar «${autor.nombre}»` : 'Agregar autor'}
            bloqueado={isSubmitting}
        >
            <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
                {errorGeneral ? <Aviso tipo="error">{errorGeneral}</Aviso> : null}
                <CampoTexto
                    etiqueta="Nombre"
                    autoComplete="off"
                    error={errors.nombre?.message}
                    {...register('nombre')}
                />
                <Boton type="submit" className="self-end" cargando={isSubmitting}>
                    {isSubmitting ? 'Guardando…' : autor ? 'Guardar cambios' : 'Agregar autor'}
                </Boton>
            </form>
        </DialogoFormulario>
    );
}
