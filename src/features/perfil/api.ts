import { pedir } from '@/shared/api/cliente';
import type { CambiarPasswordEntrada, Usuario, UsuarioEntrada } from '@/shared/api/tipos';

/** PUT reemplaza nombre y email: siempre se envían los dos. */
export function actualizarUsuario(id: number, datos: UsuarioEntrada): Promise<Usuario> {
    return pedir<Usuario>(`/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(datos) });
}

/**
 * Cierra las demás sesiones y conserva esta. Necesita la cookie de refresco (el cliente siempre
 * envía credentials: 'include'): sin ella la API cerraría también la sesión actual.
 */
export function cambiarPassword(datos: CambiarPasswordEntrada): Promise<void> {
    return pedir<void>('/auth/cambiar-password', { method: 'POST', body: JSON.stringify(datos) });
}

export function eliminarCuenta(id: number): Promise<void> {
    return pedir<void>(`/usuarios/${id}`, { method: 'DELETE' });
}
