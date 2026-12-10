import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type { FiltroUsuarios, PaginaUsuarios, Rol, Usuario } from '@/shared/api/tipos';

export function listarUsuarios(filtro: FiltroUsuarios): Promise<PaginaUsuarios> {
    return pedir<PaginaUsuarios>(`/usuarios${query(filtro)}`);
}

export function cambiarRol(id: number, rol: Rol): Promise<Usuario> {
    return pedir<Usuario>(`/usuarios/${id}/rol`, {
        method: 'PATCH',
        body: JSON.stringify({ rol }),
    });
}

export function eliminarUsuario(id: number): Promise<void> {
    return pedir<void>(`/usuarios/${id}`, { method: 'DELETE' });
}

export function obtenerUsuario(id: number): Promise<Usuario> {
    return pedir<Usuario>(`/usuarios/${id}`);
}
