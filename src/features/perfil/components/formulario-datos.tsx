'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Usuario } from '@/shared/api/tipos';
import { useSesion } from '@/shared/auth/sesion';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Aviso, type TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { actualizarUsuario } from '../api';
import { esquemaDatos, type DatosPerfil } from '../schemas';

export function FormularioDatos({ usuario }: { usuario: Usuario }) {
    const { refrescarUsuario } = useSesion();
    const [aviso, setAviso] = useState<{ tipo: TipoAviso; texto: string } | null>(null);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting, isDirty },
    } = useForm<DatosPerfil>({
        resolver: zodResolver(esquemaDatos),
        mode: 'onTouched',
        values: { nombre: usuario.nombre, email: usuario.email },
    });

    async function alEnviar(datos: DatosPerfil) {
        setAviso(null);
        // No se deshabilita el botón (ux-ui.md: mejor explicar que bloquear).
        if (!isDirty) {
            setAviso({ tipo: 'info', texto: 'No hay cambios para guardar.' });
            return;
        }
        try {
            const actualizado = await actualizarUsuario(usuario.id, datos);
            reset({ nombre: actualizado.nombre, email: actualizado.email });
            await refrescarUsuario(); // el encabezado muestra el nombre nuevo
            setAviso({ tipo: 'exito', texto: 'Datos guardados.' });
        } catch (error) {
            if (error instanceof ErrorApi && error.code === 'REGISTRO_DUPLICADO') {
                setError(
                    'email',
                    { message: 'Ese correo ya está registrado.' },
                    { shouldFocus: true },
                );
                return;
            }
            const general = aplicarErroresApi(error, setError, ['nombre', 'email']);
            if (error instanceof ErrorApi && error.code === 'VALIDACION_FALLIDA') {
                if (general) setAviso({ tipo: 'error', texto: general });
                return;
            }
            setAviso({ tipo: 'error', texto: mensajeError(error) });
        }
    }

    return (
        <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
            {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
            <CampoTexto
                etiqueta="Nombre"
                autoComplete="name"
                error={errors.nombre?.message}
                {...register('nombre')}
            />
            <CampoTexto
                etiqueta="Correo"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
            />
            <Boton type="submit" className="self-start" cargando={isSubmitting}>
                {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
            </Boton>
        </form>
    );
}
