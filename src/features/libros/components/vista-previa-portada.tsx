'use client';

import { useEffect, useRef } from 'react';

interface Props {
    archivo: File;
    /** Las medidas reales, ya girada: es lo que mide la API. */
    alAbrir: (ancho: number, alto: number) => void;
    /** El navegador no pudo abrirla: no es una imagen, aunque su extensión lo diga. */
    alFallar: () => void;
}

/**
 * La imagen elegida, sin subirla. `object-cover` en un marco 2:3 recorta por el centro, igual que la
 * API: lo que se ve aquí es lo que quedará guardado.
 */
export function VistaPreviaPortada({ archivo, alAbrir, alFallar }: Props) {
    const imagen = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const img = imagen.current;
        if (!img) return;
        // Una dirección temporal hacia el archivo. Ocupa memoria hasta que se libera.
        const direccion = URL.createObjectURL(archivo);
        img.src = direccion;
        return () => URL.revokeObjectURL(direccion);
    }, [archivo]);

    return (
        // Un archivo local no pasa por el optimizador de Next.
        // eslint-disable-next-line @next/next/no-img-element
        <img
            ref={imagen}
            alt="Vista previa de la portada"
            onLoad={(e) => alAbrir(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
            onError={alFallar}
            className="aspect-[2/3] w-40 shrink-0 rounded-md bg-muted object-cover outline-1 -outline-offset-1 outline-foreground/15"
        />
    );
}
