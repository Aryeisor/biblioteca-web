import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import { EnvolturaCampo } from './envoltura-campo';
import { estilosControl } from './estilos';

interface Props extends ComponentProps<'textarea'> {
    etiqueta: string;
    error?: string | undefined;
    ayuda?: string;
}

/** Campo de texto largo. Sin `maxLength`: no se corta lo escrito en silencio, el error lo explica. */
export function CampoArea({ etiqueta, error, ayuda, id, className, rows = 5, ...resto }: Props) {
    return (
        <EnvolturaCampo etiqueta={etiqueta} error={error} ayuda={ayuda} id={id}>
            {(aria) => (
                <textarea
                    {...aria}
                    rows={rows}
                    className={cn(estilosControl, 'resize-y', className)}
                    {...resto}
                />
            )}
        </EnvolturaCampo>
    );
}
