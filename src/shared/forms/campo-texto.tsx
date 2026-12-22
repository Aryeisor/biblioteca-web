import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { EnvolturaCampo } from './envoltura-campo';
import { estilosControl } from './estilos';

interface Props extends ComponentProps<'input'> {
    etiqueta: string;
    error?: string | undefined;
    ayuda?: string;
    /** Elemento dentro del campo, a la derecha (por ejemplo el botón "Mostrar" de la contraseña). */
    accesorio?: ReactNode;
}

/** Campo con etiqueta visible, ayuda y error enlazados para lectores de pantalla (accesibilidad.md, 5). */
export function CampoTexto({ etiqueta, error, ayuda, accesorio, id, className, ...resto }: Props) {
    return (
        <EnvolturaCampo etiqueta={etiqueta} error={error} ayuda={ayuda} id={id}>
            {(aria) => (
                <div className="relative">
                    <input
                        {...aria}
                        className={cn(estilosControl, accesorio ? 'pr-24' : null, className)}
                        {...resto}
                    />
                    {accesorio ? (
                        <div className="absolute inset-y-0 right-1 flex items-center">
                            {accesorio}
                        </div>
                    ) : null}
                </div>
            )}
        </EnvolturaCampo>
    );
}
