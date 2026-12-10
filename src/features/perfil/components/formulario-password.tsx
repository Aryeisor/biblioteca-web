'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useLayoutEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import { CampoContrasena } from '@/shared/forms/campo-contrasena';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Aviso, type TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { cambiarPassword } from '../api';
import { esquemaPassword, type DatosPassword } from '../schemas';

const VACIO: DatosPassword = { passwordActual: '', passwordNueva: '', confirmacion: '' };

export function FormularioPassword() {
    const [aviso, setAviso] = useState<{ tipo: TipoAviso; texto: string } | null>(null);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<DatosPassword>({
        resolver: zodResolver(esquemaPassword),
        mode: 'onTouched',
        defaultValues: VACIO,
    });

    // Las contraseñas no se quedan en una página oculta (<Activity>).
    useLayoutEffect(() => () => reset(VACIO), [reset]);

    async function alEnviar({ passwordActual, passwordNueva }: DatosPassword) {
        setAviso(null);
        try {
            await cambiarPassword({ passwordActual, passwordNueva });
            reset(VACIO);
            setAviso({
                tipo: 'exito',
                texto: 'Contraseña actualizada. Cerramos tus otras sesiones.',
            });
        } catch (error) {
            // 400 PASSWORD_ACTUAL_INCORRECTA trae errores[] con campo "passwordActual": va junto al
            // campo y NO cierra la sesión.
            const general = aplicarErroresApi(error, setError, ['passwordActual', 'passwordNueva']);
            if (error instanceof ErrorApi && error.status === 400) {
                if (general) setAviso({ tipo: 'error', texto: general });
                return;
            }
            setAviso({ tipo: 'error', texto: mensajeError(error) });
        }
    }

    return (
        <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
            {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
            <CampoContrasena
                etiqueta="Contraseña actual"
                autoComplete="current-password"
                error={errors.passwordActual?.message}
                {...register('passwordActual')}
            />
            <CampoContrasena
                etiqueta="Contraseña nueva"
                ayuda="Mínimo 8 caracteres."
                autoComplete="new-password"
                error={errors.passwordNueva?.message}
                {...register('passwordNueva')}
            />
            <CampoContrasena
                etiqueta="Repite la contraseña nueva"
                autoComplete="new-password"
                error={errors.confirmacion?.message}
                {...register('confirmacion')}
            />
            <Boton type="submit" className="self-start" cargando={isSubmitting}>
                {isSubmitting ? 'Cambiando…' : 'Cambiar contraseña'}
            </Boton>
        </form>
    );
}
