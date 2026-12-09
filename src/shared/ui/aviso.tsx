import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface Props {
    tipo: 'error' | 'exito';
    children: ReactNode;
    className?: string;
}

/**
 * Aviso dentro de la página (no flotante). El de error usa role="alert" (se anuncia de inmediato);
 * el de éxito, role="status" (espera a que el lector termine).
 */
export function Aviso({ tipo, children, className }: Props) {
    const Icono = tipo === 'error' ? CircleAlert : CircleCheck;
    return (
        <div
            role={tipo === 'error' ? 'alert' : 'status'}
            className={cn(
                'flex items-start gap-2 rounded-md px-3 py-2',
                tipo === 'error'
                    ? 'bg-danger-soft text-danger-strong'
                    : 'bg-success-soft text-success-strong',
                className,
            )}
        >
            <Icono aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div>{children}</div>
        </div>
    );
}
