'use client';

import {
    createContext,
    useContext,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { Aviso } from '@/shared/ui/aviso';

const Contexto = createContext<((mensaje: string) => void) | null>(null);

export function useAvisarModeracion() {
    const avisar = useContext(Contexto);
    if (!avisar) throw new Error('useAvisarModeracion debe usarse dentro de <ZonaModeracion>');
    return avisar;
}

/**
 * Guarda la confirmación FUERA de las tarjetas: al borrar una reseña su tarjeta desaparece,
 * y un aviso guardado dentro se iría con ella. También recibe el foco: el botón que lo tenía
 * ya no existe y no debe caer al <body> (accesibilidad.md, sección 3).
 */
export function ZonaModeracion({ children }: { children: ReactNode }) {
    const [mensaje, setMensaje] = useState<string | null>(null);
    const aviso = useRef<HTMLDivElement>(null);

    // La página puede ocultarse (<Activity>) y volver: el aviso no debe reaparecer.
    useLayoutEffect(() => () => setMensaje(null), []);

    // Con retraso: antes, el diálogo aún atrapa el foco y al cerrarse lo devuelve al botón.
    useEffect(() => {
        if (!mensaje) return;
        const t = setTimeout(() => aviso.current?.focus(), 100);
        return () => clearTimeout(t);
    }, [mensaje]);

    return (
        <Contexto value={setMensaje}>
            {mensaje ? (
                <div ref={aviso} tabIndex={-1} className="w-fit max-w-full outline-offset-2">
                    <Aviso tipo="exito">{mensaje}</Aviso>
                </div>
            ) : null}
            {children}
        </Contexto>
    );
}
