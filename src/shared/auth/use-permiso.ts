'use client';

import type { Usuario } from '@/shared/api/tipos';
import { puede, type Accion } from './permisos';
import { useSesion } from './sesion';

export type EstadoPermiso =
    { estado: 'cargando' } | { estado: 'denegado' } | { estado: 'permitido'; usuario: Usuario };

/**
 * ¿Puede el usuario actual entrar a esta pantalla? Solo decide qué se muestra: la API valida cada
 * petición (401/403). Sin sesión queda en 'cargando' porque RedirigirSinSesion ya lo lleva al login.
 */
export function usePermiso(accion: Accion): EstadoPermiso {
    const { sesion } = useSesion();
    if (sesion.estado !== 'autenticado') return { estado: 'cargando' };
    return puede(sesion.usuario.rol, accion)
        ? { estado: 'permitido', usuario: sesion.usuario }
        : { estado: 'denegado' };
}
