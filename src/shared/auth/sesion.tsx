'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { refrescarSesion } from '@/shared/api/cliente';
import { huboSesion } from '@/shared/api/marca-sesion';
import type { LoginEntrada, Usuario } from '@/shared/api/tipos';
import { useHidratado } from '@/shared/lib/use-hidratado';
import { cerrarSesion, iniciarSesion, obtenerUsuarioActual } from './api-sesion';

export type EstadoSesion =
    { estado: 'cargando' } | { estado: 'anonimo' } | { estado: 'autenticado'; usuario: Usuario };

interface ContextoSesion {
    sesion: EstadoSesion;
    entrar: (datos: LoginEntrada) => Promise<void>;
    salir: () => Promise<void>;
    /** Vuelve a leer /auth/me (por ejemplo, tras editar el nombre: el encabezado lo muestra). */
    refrescarUsuario: () => Promise<void>;
}

const Contexto = createContext<ContextoSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
    const [sesion, setSesion] = useState<EstadoSesion>({ estado: 'cargando' });

    // Al abrir o recargar la app: ¿hay cookie de refresco válida? Si sí, cargar el usuario.
    // Solo se pregunta si en este navegador hubo una sesión: un visitante anónimo no llama a la API.
    useEffect(() => {
        let activo = true;
        async function resolver() {
            if (!huboSesion()) {
                setSesion({ estado: 'anonimo' });
                return;
            }
            try {
                const haySesion = await refrescarSesion();
                const siguiente: EstadoSesion = haySesion
                    ? { estado: 'autenticado', usuario: await obtenerUsuarioActual() }
                    : { estado: 'anonimo' };
                if (activo) setSesion(siguiente);
            } catch (error) {
                // Sin red, API caída o 429: se muestra como anónimo; la cookie sigue ahí y la
                // próxima carga lo vuelve a intentar.
                console.error(error);
                if (activo) setSesion({ estado: 'anonimo' });
            }
        }
        void resolver();
        return () => {
            activo = false;
        };
    }, []);

    const entrar = useCallback(async (datos: LoginEntrada) => {
        await iniciarSesion(datos);
        setSesion({ estado: 'autenticado', usuario: await obtenerUsuarioActual() });
    }, []);

    const salir = useCallback(async () => {
        try {
            await cerrarSesion();
        } finally {
            setSesion({ estado: 'anonimo' });
        }
    }, []);

    const refrescarUsuario = useCallback(async () => {
        setSesion({ estado: 'autenticado', usuario: await obtenerUsuarioActual() });
    }, []);

    const valor = useMemo(
        () => ({ sesion, entrar, salir, refrescarUsuario }),
        [sesion, entrar, salir, refrescarUsuario],
    );
    return <Contexto value={valor}>{children}</Contexto>;
}

/**
 * Mientras un bloque se hidrata responde "cargando", lo mismo que dibujó el servidor. Un bloque que
 * llega tarde por un <Suspense> puede hidratarse cuando ya se sabe quién es la persona: sin esto,
 * su primer render no coincidiría con el HTML (error #418 de React).
 */
export function useSesion(): ContextoSesion {
    const contexto = useContext(Contexto);
    const hidratado = useHidratado();
    if (!contexto) throw new Error('useSesion debe usarse dentro de <SesionProvider>');
    return hidratado ? contexto : { ...contexto, sesion: { estado: 'cargando' } };
}
