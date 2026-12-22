import { CircleAlert } from 'lucide-react';
import { useId, type ReactNode } from 'react';

/** Lo que el control (input, textarea) necesita para quedar enlazado a su etiqueta, ayuda y error. */
export interface PropsAria {
    id: string;
    'aria-invalid': true | undefined;
    'aria-describedby': string | undefined;
}

interface Props {
    etiqueta: string;
    error?: string | undefined;
    ayuda?: string | undefined;
    id?: string | undefined;
    children: (aria: PropsAria) => ReactNode;
}

/**
 * Etiqueta visible, ayuda y error enlazados para lectores de pantalla (accesibilidad.md, 5).
 * Lo comparten los campos de texto: así la accesibilidad se arregla en un solo lugar.
 */
export function EnvolturaCampo({ etiqueta, error, ayuda, id, children }: Props) {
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
            {children({
                id: idCampo,
                'aria-invalid': error ? true : undefined,
                'aria-describedby': describe || undefined,
            })}
            {error ? (
                <p id={idError} className="flex items-start gap-1.5 text-sm text-destructive">
                    <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {error}
                </p>
            ) : null}
        </div>
    );
}
