import { establecerToken, pedir } from '@/shared/api/cliente';
import type { LoginEntrada, Token, Usuario } from '@/shared/api/tipos';

export async function iniciarSesion(datos: LoginEntrada): Promise<void> {
    const { token } = await pedir<Token>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify(datos) },
        false,
    );
    establecerToken(token);
}

/** Lee el usuario de la base de datos (nombre y rol al día), no del JWT. */
export function obtenerUsuarioActual(): Promise<Usuario> {
    return pedir<Usuario>('/auth/me');
}

/** Cierra la sesión de este dispositivo. El token en memoria se borra aunque la API falle. */
export async function cerrarSesion(): Promise<void> {
    try {
        await pedir<void>('/auth/logout', { method: 'POST' }, false);
    } finally {
        establecerToken(null);
    }
}
