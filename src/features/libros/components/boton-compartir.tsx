'use client';

import { Check, Share2 } from 'lucide-react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';

interface Props {
    libroId: number;
    titulo: string;
}

/**
 * Comparte el enlace del libro: con el menú del sistema en pantallas táctiles y copiándolo en las
 * demás. Va a la derecha del corazón, en la misma celda de la rejilla (tarjeta y detalle).
 */
export function BotonCompartir({ libroId, titulo }: Props) {
    const [copiado, setCopiado] = useState(false);
    const [enlaceSinCopiar, setEnlaceSinCopiar] = useState<string | null>(null);

    useEffect(() => {
        if (!copiado) return;
        const temporizador = setTimeout(() => setCopiado(false), 5000);
        return () => clearTimeout(temporizador);
    }, [copiado]);

    // La página puede ocultarse (<Activity>) y volver: los mensajes no deben reaparecer.
    useLayoutEffect(
        () => () => {
            setCopiado(false);
            setEnlaceSinCopiar(null);
        },
        [],
    );

    async function compartir() {
        setEnlaceSinCopiar(null);
        // No es la URL de la página: desde una tarjeta sería la del catálogo.
        const url = `${location.origin}/libros/${libroId}`;

        // Algunos navegadores de escritorio también tienen share, pero allí copiar es más directo.
        // Sin HTTPS no existen ni share ni clipboard, aunque los tipos digan que sí.
        if ('share' in navigator && matchMedia('(pointer: coarse)').matches) {
            try {
                await navigator.share({ title: titulo, url });
                return;
            } catch (error) {
                // Cerró el menú: no es un fallo.
                if (error instanceof DOMException && error.name === 'AbortError') return;
            }
        }

        try {
            await navigator.clipboard.writeText(url);
            setCopiado(true);
        } catch {
            setCopiado(false);
            setEnlaceSinCopiar(url);
        }
    }

    const Icono = copiado ? Check : Share2;

    return (
        <>
            {/* z-10: por encima del enlace estirado de la tarjeta, como el corazón. */}
            <div className="relative z-10 col-start-1 row-start-2 translate-x-1/2 justify-self-center">
                <Boton
                    variante="fantasma"
                    tamano="icono"
                    aria-label={`Compartir «${titulo}»`}
                    title="Compartir"
                    onClick={() => void compartir()}
                >
                    <Icono aria-hidden className="size-6 text-primary" />
                </Boton>
                {/* Siempre en el DOM para que se anuncie. Flota centrado en la portada (el borde izquierdo
                    del botón es su centro): no cambia el alto de la tarjeta ni tapa su texto. */}
                <span
                    role="status"
                    className="pointer-events-none absolute bottom-full left-0 -translate-x-1/2 rounded-md bg-success-soft text-sm font-medium whitespace-nowrap text-success-strong not-empty:px-2 not-empty:py-1"
                >
                    {copiado ? 'Enlace copiado' : null}
                </span>
            </div>
            {enlaceSinCopiar ? (
                <Aviso tipo="error" className="relative z-10 col-span-full mt-2">
                    No pudimos copiar el enlace. Cópialo desde aquí:{' '}
                    <span className="break-all select-all">{enlaceSinCopiar}</span>
                </Aviso>
            ) : null}
        </>
    );
}
