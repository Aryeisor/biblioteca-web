'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import { CampoContrasena } from '@/shared/forms/campo-contrasena';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { registrar } from '../api';
import { guardarCorreoRegistrado } from '../registro-pendiente';
import { esquemaRegistro, type DatosRegistro } from '../schemas';

export function FormularioRegistro() {
    const router = useRouter();
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        resetField,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<DatosRegistro>({
        resolver: zodResolver(esquemaRegistro),
        mode: 'onTouched',
        defaultValues: { nombre: '', email: '', password: '' },
    });

    // Con cacheComponents, Next no desmonta la página al navegar: la oculta con <Activity> y
    // conserva lo escrito. La contraseña nunca debe quedarse: se borra al ocultar la página.
    useLayoutEffect(() => {
        return () => {
            resetField('password');
            setErrorGeneral(null);
        };
    }, [resetField]);

    async function alEnviar(datos: DatosRegistro) {
        setErrorGeneral(null);
        try {
            const usuario = await registrar(datos);
            guardarCorreoRegistrado(usuario.email);
            reset(); // la página queda oculta, no debe guardar nada
            router.push('/login');
        } catch (error) {
            if (error instanceof ErrorApi && error.code === 'REGISTRO_DUPLICADO') {
                setError(
                    'email',
                    { message: 'Ese correo ya está registrado.' },
                    { shouldFocus: true },
                );
                return;
            }
            const general = aplicarErroresApi(error, setError, ['nombre', 'email', 'password']);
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
                etiqueta="Nombre"
                autoComplete="name"
                placeholder="Ana Pérez"
                error={errors.nombre?.message}
                {...register('nombre')}
            />
            <CampoTexto
                etiqueta="Correo"
                type="email"
                autoComplete="email"
                placeholder="ana@correo.com"
                error={errors.email?.message}
                {...register('email')}
            />
            <CampoContrasena
                etiqueta="Contraseña"
                ayuda="Mínimo 8 caracteres."
                autoComplete="new-password"
                error={errors.password?.message}
                {...register('password')}
            />

            <Boton type="submit" cargando={isSubmitting}>
                {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
            </Boton>
        </form>
    );
}
