import { establecerToken } from '@/shared/api/cliente';

/**
 * Sale de la sesión con una recarga COMPLETA hacia el inicio.
 *
 * No se usa router.push a propósito: con cacheComponents, Next conserva en memoria las páginas
 * ocultas por <Activity> (formularios, caché de TanStack Query) y el token. La recarga borra todo
 * lo del usuario. Lo recomienda la guía "Preserving UI state" de Next para el cierre de sesión.
 * Se usa al cerrar sesión y al eliminar la cuenta.
 */
export function recargarSinSesion(): void {
    establecerToken(null);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- ver el comentario de arriba
    window.location.assign('/');
}
