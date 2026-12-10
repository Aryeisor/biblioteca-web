'use client';

import { Check, ChevronDown, type LucideIcon } from 'lucide-react';
import { Select } from 'radix-ui';
import { cn } from '@/shared/lib/cn';
import { estilosControl } from './estilos';

export interface OpcionSelector {
    valor: string;
    etiqueta: string;
    icono?: LucideIcon;
}

interface Props {
    /** Debe coincidir con el htmlFor del <label>: así el lector de pantalla anuncia la etiqueta. */
    id: string;
    valor: string;
    opciones: readonly OpcionSelector[];
    alCambiar: (valor: string) => void;
    className?: string;
    /** Texto cuando aún no hay nada elegido (valor ''). */
    placeholder?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
}

/**
 * Selector con el aspecto de la app (el <select> nativo lo dibuja el sistema operativo y no se
 * puede estilizar). Radix aporta lo accesible: flechas y letras para moverse, Enter para elegir,
 * Escape para cerrar y el rol "combobox" con su lista.
 */
export function Selector({
    id,
    valor,
    opciones,
    alCambiar,
    className,
    placeholder,
    ...aria
}: Props) {
    return (
        <Select.Root value={valor} onValueChange={alCambiar}>
            <Select.Trigger
                id={id}
                {...aria}
                className={cn(
                    estilosControl,
                    'group inline-flex items-center justify-between gap-2 text-left data-[state=open]:border-ring',
                    className,
                )}
            >
                <Select.Value placeholder={placeholder} />
                <Select.Icon asChild>
                    <ChevronDown
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180"
                    />
                </Select.Icon>
            </Select.Trigger>

            <Select.Portal>
                <Select.Content
                    position="popper"
                    sideOffset={6}
                    className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border border-border bg-card text-card-foreground shadow-lg"
                >
                    <Select.Viewport className="p-1">
                        {opciones.map(({ valor: v, etiqueta, icono: Icono }) => (
                            <Select.Item
                                key={v}
                                value={v}
                                className="relative flex min-h-11 cursor-pointer items-center rounded-sm pr-3 pl-9 outline-none select-none data-highlighted:bg-muted data-[state=checked]:font-semibold"
                            >
                                <Select.ItemIndicator className="absolute left-3 inline-flex">
                                    <Check aria-hidden className="size-4 text-primary" />
                                </Select.ItemIndicator>
                                {/* El ItemText también se muestra en el botón cerrado, con su icono. */}
                                <Select.ItemText>
                                    <span className="inline-flex items-center gap-2">
                                        {Icono ? (
                                            <Icono
                                                aria-hidden
                                                className="size-4 shrink-0 text-muted-foreground"
                                            />
                                        ) : null}
                                        {etiqueta}
                                    </span>
                                </Select.ItemText>
                            </Select.Item>
                        ))}
                    </Select.Viewport>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    );
}
