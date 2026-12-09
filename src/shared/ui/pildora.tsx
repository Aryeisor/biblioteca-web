import { cva, type VariantProps } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

const estilosPildora = cva(
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium',
    {
        variants: {
            tono: {
                success: 'bg-success-soft text-success-strong',
                warning: 'bg-warning-soft text-warning-strong',
                danger: 'bg-danger-soft text-danger-strong',
                info: 'bg-info-soft text-info-strong',
                neutral: 'bg-neutral-soft text-neutral-strong',
            },
        },
        defaultVariants: { tono: 'neutral' },
    },
);

interface Props extends VariantProps<typeof estilosPildora> {
    /** Obligatorio: el color nunca es la única señal del estado. */
    icono: LucideIcon;
    children: ReactNode;
    className?: string;
}

/** Estado en forma de píldora suave: siempre texto + icono. */
export function Pildora({ tono, icono: Icono, children, className }: Props) {
    return (
        <span className={cn(estilosPildora({ tono }), className)}>
            <Icono aria-hidden className="size-4 shrink-0" />
            {children}
        </span>
    );
}
