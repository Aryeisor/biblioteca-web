'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { aplicarTema, CLAVE_TEMA, esTema, TEMAS, type Tema } from './tema';

const ETIQUETAS: Record<Tema, string> = { claro: 'Claro', oscuro: 'Oscuro', sistema: 'Sistema' };
const EVENTO = 'nexo-tema-cambiado';

function leerTema(): Tema {
    try {
        const guardado = localStorage.getItem(CLAVE_TEMA);
        return esTema(guardado) ? guardado : 'sistema';
    } catch {
        return 'sistema';
    }
}

function suscribirse(avisar: () => void) {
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

export function SelectorTema() {
    // En el servidor no hay localStorage: devuelve null y ningún botón aparece marcado
    // hasta hidratar. El color correcto ya lo puso el script del <head>.
    const tema = useSyncExternalStore(suscribirse, leerTema, () => null);

    // Con "sistema", seguir los cambios del sistema operativo mientras la página está abierta.
    useEffect(() => {
        if (tema === null) return;
        aplicarTema(tema);
        if (tema !== 'sistema') return;
        const consulta = window.matchMedia('(prefers-color-scheme: dark)');
        const alCambiar = () => aplicarTema('sistema');
        consulta.addEventListener('change', alCambiar);
        return () => consulta.removeEventListener('change', alCambiar);
    }, [tema]);

    return (
        <div
            role="group"
            aria-label="Tema"
            className="flex rounded-md border border-border-strong p-0.5"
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
