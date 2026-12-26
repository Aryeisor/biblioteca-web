'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { GeneroConLibros } from '@/shared/api/tipos';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoFormulario } from '@/shared/ui/dialogo-formulario';
import { useGuardarGenero } from '../queries';
import { esquemaGenero, type DatosGenero } from '../schemas';

interface Props {
    /** null = crear; un género = renombrar. */
    genero: GeneroConLibros | null;
    disparador: ReactNode;
    alGuardar: (texto: string) => Promise<void>;
    /** Otra persona lo eliminó: su fila va a desaparecer, y con ella este diálogo. */
    alNoExistir: (genero: GeneroConLibros) => void;
}

export function FormularioGenero({ genero, disparador, alGuardar, alNoExistir }: Props) {
    const [abierto, setAbierto] = useState(false);
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
    const guardar = useGuardarGenero();
    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<DatosGenero>({
        resolver: zodResolver(esquemaGenero),
        mode: 'onTouched',
        defaultValues: { nombre: genero?.nombre ?? '' },
    });

    async function alEnviar(datos: DatosGenero) {
        setErrorGeneral(null);
        try {
            const resultado = await guardar.mutateAsync({
                id: genero?.id ?? null,
                nombre: datos.nombre,
            });
            setAbierto(false);
            await alGuardar(
                genero
                    ? `Género actualizado: ${resultado.nombre}.`
                    : `Género agregado: ${resultado.nombre}.`,
            );
        } catch (error) {
            if (error instanceof ErrorApi && error.code === 'REGISTRO_DUPLICADO') {
                // Va en el campo y no como aviso general: ahí es donde se corrige.
                setError(
                    'nombre',
                    { type: 'server', message: 'Ya existe un género con ese nombre.' },
                    { shouldFocus: true },
                );
                return;
            }
            if (genero && error instanceof ErrorApi && error.status === 404) {
                setAbierto(false);
                alNoExistir(genero);
                return;
            }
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
                    reset({ nombre: genero?.nombre ?? '' });
                    setErrorGeneral(null);
                }
            }}
            disparador={disparador}
            titulo={genero ? `Renombrar «${genero.nombre}»` : 'Agregar género'}
            {...(genero && genero.libros_count > 0
                ? {
                      descripcion: `El cambio se verá en ${pluralizar(genero.libros_count, 'libro', 'libros')}.`,
                  }
                : {})}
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
                    {isSubmitting ? 'Guardando…' : genero ? 'Guardar cambios' : 'Agregar género'}
                </Boton>
            </form>
        </DialogoFormulario>
    );
}
