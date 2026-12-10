'use client';

import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Usuario } from '@/shared/api/tipos';
import { recargarSinSesion } from '@/shared/auth/recargar-sin-sesion';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { eliminarCuenta } from '../api';

export function EliminarCuenta({ usuario }: { usuario: Usuario }) {
    return (
        <DialogoConfirmacion
            disparador={<Boton variante="destructivo">Eliminar mi cuenta</Boton>}
            titulo="Eliminar tu cuenta"
            descripcion="Se cerrará tu sesión y no podrás recuperar la cuenta. Esta acción no se puede deshacer."
            textoConfirmar="Eliminar mi cuenta"
            textoConfirmando="Eliminando…"
            alConfirmar={async () => {
                await eliminarCuenta(usuario.id);
                recargarSinSesion();
            }}
            describirError={(error) =>
                error instanceof ErrorApi && error.code === 'REGISTRO_RELACIONADO'
                    ? 'No puedes eliminar tu cuenta porque tienes préstamos registrados, incluso ya devueltos.'
                    : mensajeError(error)
            }
        />
    );
}
