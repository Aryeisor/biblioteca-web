import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type TipoAviso = 'error' | 'advertencia' | 'info' | 'exito';

/** Cada tipo: color suave de fondo + texto fuerte + icono propio (el color nunca va solo). */
const ESTILOS: Record<TipoAviso, { clases: string; icono: LucideIcon }> = {
    error: { clases: 'bg-danger-soft text-danger-strong', icono: CircleAlert },
    advertencia: { clases: 'bg-warning-soft text-warning-strong', icono: TriangleAlert },
    info: { clases: 'bg-info-soft text-info-strong', icono: Info },
    exito: { clases: 'bg-success-soft text-success-strong', icono: CircleCheck },
};

interface Props {
    tipo: TipoAviso;
    children: ReactNode;
    className?: string;
}

/**
 * Aviso dentro de la página (ux-ui.md, sección 8). Toda alerta del sistema usa este componente:
 * nunca texto suelto. El error usa role="alert" (se anuncia de inmediato); los demás,
 * role="status" (esperan a que el lector de pantalla termine).
 *
 * - error: algo falló y hay que actuar (no se pudo prestar, falló la red).
 * - advertencia: no está permitido ahora, con una salida (llegaste al límite: devuelve uno).
 * - info: dato útil, nada falló (ya lo tienes prestado, no hay cambios que guardar).
 * - exito: el servidor confirmó la acción.
 */
export function Aviso({ tipo, children, className }: Props) {
    const { clases, icono: Icono } = ESTILOS[tipo];
    return (
        <div
            role={tipo === 'error' ? 'alert' : 'status'}
            className={cn('flex items-start gap-2 rounded-md px-3 py-2', clases, className)}
        >
            <Icono aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div>{children}</div>
        </div>
    );
}
