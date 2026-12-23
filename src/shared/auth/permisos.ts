import type { Rol } from '@/shared/api/tipos';

/**
 * Qué puede hacer cada rol en la INTERFAZ (espejo de rbac-matriz-permisos.md).
 * Solo decide qué se muestra: la API vuelve a validar cada petición. Ocultar un botón no es seguridad.
 */
const PERMISOS = {
    pedir_prestamo: ['lector', 'bibliotecario', 'admin'],
    prestar_a_otros: ['bibliotecario', 'admin'],
    devolver_prestamo: ['bibliotecario', 'admin'],
    ver_todos_los_prestamos: ['bibliotecario', 'admin'],
    gestionar_catalogo: ['bibliotecario', 'admin'],
    eliminar_del_catalogo: ['admin'],
    ver_usuarios: ['bibliotecario', 'admin'],
    cambiar_rol: ['admin'],
    ver_auditoria: ['admin'],
    moderar_resenas: ['admin'],
} as const satisfies Record<string, readonly Rol[]>;

export type Accion = keyof typeof PERMISOS;

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
    return rol != null && (PERMISOS[accion] as readonly Rol[]).includes(rol);
}
