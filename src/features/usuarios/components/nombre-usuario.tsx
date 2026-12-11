'use client';

import { ErrorApi } from '@/shared/api/errores';
import { useUsuario } from '../queries';

/**
 * Nombre de una persona a partir de su id. TanStack Query evita pedir dos veces el mismo id.
 * Los registros pueden apuntar a usuarios ya borrados (la auditoría no tiene claves foráneas).
 */
export function NombreUsuario({ id }: { id: number }) {
    const usuario = useUsuario(id);
    if (usuario.isPending) return <span className="text-muted-foreground">…</span>;
    if (usuario.isError) {
        return (
            <span className="text-muted-foreground">
                {usuario.error instanceof ErrorApi && usuario.error.status === 404
                    ? `una cuenta eliminada (#${id})`
                    : `el usuario #${id}`}
            </span>
        );
    }
    return <strong className="font-semibold">{usuario.data.nombre}</strong>;
}
