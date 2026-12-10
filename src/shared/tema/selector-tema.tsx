'use client';

import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { cn } from '@/shared/lib/cn';
import { aplicarTema, CLAVE_TEMA, esTema, TEMAS, type Tema } from './tema';

const ETIQUETAS: Record<Tema, string> = { claro: 'Claro', oscuro: 'Oscuro', sistema: 'Sistema' };
const ICONOS: Record<Tema, LucideIcon> = { claro: Sun, oscuro: Moon, sistema: Monitor };
/** En la versión de iconos, Sistema va primero: es la opción por defecto. */
const ORDEN_ICONOS: readonly Tema[] = ['sistema', 'claro', 'oscuro'];
const EVENTO = 'nexo-tema-cambiado';

export function leerTema(): Tema {
    try {
        const guardado = localStorage.getItem(CLAVE_TEMA);
        return esTema(guardado) ? guardado : 'sistema';
    } catch {
        return 'sistema';
    }
}

export function suscribirseTema(avisar: () => void) {
    window.addEventListener(EVENTO, avisar);
    window.addEventListener('storage', avisar); // otra pestaña cambió el tema
    return () => {
        window.removeEventListener(EVENTO, avisar);
        window.removeEventListener('storage', avisar);
    };
}

function guardarTema(tema: Tema) {
    try {
        localStorage.setItem(CLAVE_TEMA, tema);
    } catch {
        // Sin localStorage (modo privado estricto): el tema se aplica igual, solo no se recuerda.
    }
    aplicarTema(tema);
    window.dispatchEvent(new Event(EVENTO));
}

interface Props {
    /**
     * 'texto': botones con palabras (Mi perfil, hay espacio y se lee sin adivinar).
     * 'iconos': píldora compacta con monitor, sol y luna (encabezado y menú móvil sin sesión).
     */
    variante?: 'texto' | 'iconos';
}

export function SelectorTema({ variante = 'texto' }: Props) {
    // En el servidor no hay localStorage: devuelve null y ningún botón aparece marcado
    // hasta hidratar. El color correcto ya lo puso el script del <head>.
    const tema = useSyncExternalStore(suscribirseTema, leerTema, () => null);

    if (variante === 'iconos') {
        return (
            <div
                role="group"
                aria-label="Tema"
                className="inline-flex rounded-full border border-border-strong"
            >
                {ORDEN_ICONOS.map((opcion) => {
                    const Icono = ICONOS[opcion];
                    return (
                        <button
                            key={opcion}
                            type="button"
                            aria-pressed={tema === opcion}
                            title={`Tema ${ETIQUETAS[opcion].toLowerCase()}`}
                            onClick={() => guardarTema(opcion)}
                            className={cn(
                                'inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground',
                                'aria-pressed:bg-secondary aria-pressed:text-foreground',
                            )}
                        >
                            <Icono aria-hidden className="size-5" />
                            <span className="sr-only">{ETIQUETAS[opcion]}</span>
                        </button>
                    );
                })}
            </div>
        );
    }

    return (
        <div
            role="group"
            aria-label="Tema"
            className="inline-flex rounded-md border border-border-strong p-0.5"
        >
            {TEMAS.map((opcion) => (
                <button
                    key={opcion}
                    type="button"
                    aria-pressed={tema === opcion}
                    onClick={() => guardarTema(opcion)}
                    className="min-h-11 rounded-sm px-3 text-sm text-foreground hover:bg-muted aria-pressed:bg-secondary aria-pressed:font-semibold"
                >
                    {ETIQUETAS[opcion]}
                </button>
            ))}
        </div>
    );
}
