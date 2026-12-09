import { CircleAlert } from 'lucide-react';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface Props extends ComponentProps<'input'> {
    etiqueta: string;
    error?: string | undefined;
    ayuda?: string;
    /** Elemento dentro del campo, a la derecha (por ejemplo el botón "Mostrar" de la contraseña). */
    accesorio?: ReactNode;
}

/** Campo con etiqueta visible, ayuda y error enlazados para lectores de pantalla (accesibilidad.md, 5). */
export function CampoTexto({ etiqueta, error, ayuda, accesorio, id, className, ...resto }: Props) {
    const idGenerado = useId();
    const idCampo = id ?? idGenerado;
    const idAyuda = `${idCampo}-ayuda`;
    const idError = `${idCampo}-error`;
    const describe = [ayuda ? idAyuda : null, error ? idError : null].filter(Boolean).join(' ');

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={idCampo} className="font-medium">
                {etiqueta}
            </label>
            {ayuda ? (
                <p id={idAyuda} className="text-sm text-muted-foreground">
                    {ayuda}
                </p>
            ) : null}
            <div className="relative">
                <input
                    id={idCampo}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describe || undefined}
                    className={cn(
                        'min-h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-card-foreground placeholder:text-muted-foreground focus-visible:border-ring aria-invalid:border-destructive',
                        accesorio ? 'pr-24' : null,
                        className,
                    )}
                    {...resto}
                />
                {accesorio ? (
                    <div className="absolute inset-y-0 right-1 flex items-center">{accesorio}</div>
                ) : null}
            </div>
            {error ? (
                <p id={idError} className="flex items-start gap-1.5 text-sm text-destructive">
                    <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {error}
                </p>
            ) : null}
        </div>
    );
}
