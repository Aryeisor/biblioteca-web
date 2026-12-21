import {
    KeyRound,
    LogIn,
    LogOut,
    MessageSquareX,
    ShieldAlert,
    UserCog,
    UserPlus,
    UserX,
    type LucideIcon,
} from 'lucide-react';
import type { AccionAuditoria } from '@/shared/api/tipos';

type Tono = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/** Cómo se muestra cada acción: etiqueta del filtro, icono y tono (paleta-colores.md, 6). */
export const ACCIONES: Record<
    AccionAuditoria,
    { etiqueta: string; icono: LucideIcon; tono: Tono }
> = {
    registro: { etiqueta: 'Cuentas creadas', icono: UserPlus, tono: 'success' },
    login_exitoso: { etiqueta: 'Inicios de sesión', icono: LogIn, tono: 'success' },
    login_fallido: { etiqueta: 'Inicios de sesión fallidos', icono: ShieldAlert, tono: 'warning' },
    refresh_reuso_detectado: {
        etiqueta: 'Reúso de sesión detectado',
        icono: ShieldAlert,
        tono: 'danger',
    },
    logout: { etiqueta: 'Cierres de sesión', icono: LogOut, tono: 'neutral' },
    logout_todo: { etiqueta: 'Cierres en todos los dispositivos', icono: LogOut, tono: 'neutral' },
    rol_cambiado: { etiqueta: 'Cambios de rol', icono: UserCog, tono: 'info' },
    password_cambiada: { etiqueta: 'Contraseñas cambiadas', icono: KeyRound, tono: 'info' },
    usuario_eliminado: { etiqueta: 'Cuentas eliminadas', icono: UserX, tono: 'danger' },
    resena_eliminada: { etiqueta: 'Reseñas eliminadas', icono: MessageSquareX, tono: 'warning' },
};

export const TONOS: Record<Tono, string> = {
    success: 'bg-success-soft text-success-strong',
    warning: 'bg-warning-soft text-warning-strong',
    danger: 'bg-danger-soft text-danger-strong',
    info: 'bg-info-soft text-info-strong',
    neutral: 'bg-neutral-soft text-neutral-strong',
};
