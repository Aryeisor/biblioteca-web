'use client';

import { useState, type ComponentProps } from 'react';
import { CampoTexto } from './campo-texto';

type Props = Omit<ComponentProps<typeof CampoTexto>, 'type' | 'accesorio'>;

/** Campo de contraseña con botón "Mostrar". Se puede pegar y usar gestores de contraseñas. */
export function CampoContrasena(props: Props) {
    const [visible, setVisible] = useState(false);

    return (
        <CampoTexto
            {...props}
            type={visible ? 'text' : 'password'}
            accesorio={
                <button
                    type="button"
                    aria-pressed={visible}
                    onClick={() => setVisible((actual) => !actual)}
                    className="min-h-9 rounded-sm px-3 text-sm font-medium text-foreground hover:bg-muted"
                >
                    Mostrar
                </button>
            }
        />
    );
}
