'use client';

import { Search } from 'lucide-react';
import { useEffect, useState, type Ref } from 'react';
import { cn } from '@/shared/lib/cn';
import { estilosControl } from './estilos';

const ESPERA_MS = 300;

interface Props {
    id: string;
    etiqueta: string;
    placeholder: string;
    /** El texto que hay hoy en la URL (?q=). */
    valor: string;
    /** Se llama cuando la persona deja de escribir ~300 ms, o al pulsar Enter. */
    alBuscar: (texto: string) => void;
    ref?: Ref<HTMLInputElement>;
    'aria-invalid'?: true | undefined;
    'aria-describedby'?: string | undefined;
}

/**
 * Caja de búsqueda con espera (ux-ui.md, sección 5). La comparten el catálogo y autores.
 * Si la URL cambia desde fuera (por ejemplo "Limpiar filtros"), el texto se actualiza.
 */
export function CampoBusqueda({ id, etiqueta, placeholder, valor, alBuscar, ref, ...aria }: Props) {
    // Texto que se está escribiendo vs. el último que se envió a la URL.
    const [texto, setTexto] = useState(valor);
    const [enviado, setEnviado] = useState(valor);
    // Patrón de React "ajustar el estado durante el render", sin efecto.
    const [valorPrevio, setValorPrevio] = useState(valor);
    if (valor !== valorPrevio) {
        setValorPrevio(valor);
        if (valor !== enviado) {
            setTexto(valor);
            setEnviado(valor);
        }
    }

    function enviar(nuevo: string) {
        setEnviado(nuevo);
        alBuscar(nuevo);
    }

    useEffect(() => {
        const limpio = texto.trim();
        if (limpio === enviado) return;
        const temporizador = setTimeout(() => {
            setEnviado(limpio);
            alBuscar(limpio);
        }, ESPERA_MS);
        return () => clearTimeout(temporizador);
    }, [texto, enviado, alBuscar]);

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="font-medium">
                {etiqueta}
            </label>
            <div className="relative">
                <Search
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                    ref={ref}
                    id={id}
                    {...aria}
                    type="search"
                    value={texto}
                    onChange={(evento) => setTexto(evento.target.value)}
                    onKeyDown={(evento) => {
                        if (evento.key === 'Enter') {
                            evento.preventDefault();
                            enviar(texto.trim());
                        }
                    }}
                    placeholder={placeholder}
                    maxLength={100}
                    className={cn(estilosControl, 'pl-9')}
                />
            </div>
        </div>
    );
}
