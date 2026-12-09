'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import { useSesion } from '@/shared/auth/sesion';
import { CampoContrasena } from '@/shared/forms/campo-contrasena';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { rutaInternaSegura } from '@/shared/lib/redireccion';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { tomarCorreoRegistrado } from '../registro-pendiente';
import { esquemaLogin, type DatosLogin } from '../schemas';

export function FormularioLogin() {
    const { entrar } = useSesion();
    const router = useRouter();
    const destino = rutaInternaSegura(useSearchParams().get('volverA'));
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        resetField,
        formState: { errors, isSubmitting, defaultValues },
    } = useForm<DatosLogin>({
        resolver: zodResolver(esquemaLogin),
        mode: 'onTouched', // valida al salir del campo y luego mientras se escribe
        defaultValues: { email: '', password: '' },
    });

    // Si viene de crear la cuenta: aviso y correo ya escrito (WCAG 3.3.7, no pedir dos veces).
    // El correo entra como valor inicial del formulario; de ahí se deduce si hay que avisar.
    useEffect(() => {
        const email = tomarCorreoRegistrado();
        if (email) reset({ email, password: '' });
    }, [reset]);
    const cuentaCreada = Boolean(defaultValues?.email);

    // Con cacheComponents, Next no desmonta la página al navegar: la oculta con <Activity> y
    // conserva lo escrito. La contraseña nunca debe quedarse: se borra al ocultar la página.
    // (Solo la contraseña: borrar todo rompería el correo que llega del registro en desarrollo,
    // donde StrictMode monta, limpia y vuelve a montar.)
    useLayoutEffect(() => {
        return () => {
            resetField('password');
            setErrorGeneral(null);
        };
    }, [resetField]);

    async function alEnviar(datos: DatosLogin) {
        setErrorGeneral(null);
        try {
            await entrar(datos);
            reset({ email: '', password: '' }); // la página queda oculta, no debe guardar nada
            router.replace(destino);
        } catch (error) {
            // No se dice cuál de los dos falló: evita revelar qué correos tienen cuenta.
            if (error instanceof ErrorApi && error.status === 401) {
                setErrorGeneral('El correo o la contraseña no coinciden.');
                return;
            }
            const general = aplicarErroresApi(error, setError, ['email', 'password']);
            if (error instanceof ErrorApi && error.code === 'VALIDACION_FALLIDA') {
                setErrorGeneral(general);
                return;
            }
            setErrorGeneral(mensajeError(error));
        }
    }

    return (
        <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
            {cuentaCreada ? (
                <Aviso tipo="exito">Cuenta creada. Ya puedes iniciar sesión.</Aviso>
            ) : null}
            {errorGeneral ? <Aviso tipo="error">{errorGeneral}</Aviso> : null}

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
                autoComplete="current-password"
                error={errors.password?.message}
                {...register('password')}
            />

            <Boton type="submit" cargando={isSubmitting}>
                {isSubmitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
            </Boton>
        </form>
    );
}
