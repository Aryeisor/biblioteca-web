import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/**
 * Estilos del botón (paleta-colores.md, sección 5). Se exportan aparte para dar el mismo
 * aspecto a un <Link> que navega: un enlace sigue siendo enlace, solo se ve como botón.
 */
export const estilosBoton = cva(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress',
    {
        variants: {
            variante: {
                primario: 'bg-primary text-primary-foreground hover:bg-primary/90',
                secundario:
                    'border border-border-strong bg-transparent text-foreground hover:bg-muted',
                destacado: 'bg-highlight text-highlight-foreground hover:bg-highlight/90',
                destructivo: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
                fantasma: 'bg-transparent text-foreground hover:bg-muted',
            },
            tamano: {
                normal: '',
                icono: 'size-11 px-0',
            },
        },
        defaultVariants: { variante: 'primario', tamano: 'normal' },
    },
);

type Props = ComponentProps<'button'> &
    VariantProps<typeof estilosBoton> & {
        /** Muestra un spinner, marca aria-busy e ignora los clics mientras dura la acción. */
        cargando?: boolean;
    };

export function Boton({
    variante,
    tamano,
    cargando = false,
    className,
    children,
    onClick,
    type = 'button',
    ...resto
}: Props) {
    return (
        <button
            type={type}
            aria-busy={cargando || undefined}
            // Mientras carga, el clic se anula (también el envío del formulario con Enter):
            // así no se crean dos préstamos por impaciencia. No se usa `disabled` porque
            // quitaría el foco del botón y el lector de pantalla dejaría de anunciarlo.
            onClick={cargando ? (evento) => evento.preventDefault() : onClick}
            className={cn(estilosBoton({ variante, tamano }), className)}
            {...resto}
        >
            {cargando ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            {children}
        </button>
    );
}
