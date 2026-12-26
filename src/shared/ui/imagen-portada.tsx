'use client';

import { useState } from 'react';

interface Props {
    src: string;
    /** La imagen principal de la página: se pide enseguida, sin esperar a que esté a la vista. */
    prioritaria: boolean;
}

/**
 * La imagen de una portada. Si no carga, desaparece y queda a la vista lo que hay debajo. Puede
 * fallar aunque el libro tenga portada: una respuesta en caché trae la dirección de una ya borrada.
 */
export function ImagenPortada({ src, prioritaria }: Props) {
    // Se guarda CUÁL falló y no solo que falló: si llega otra dirección, se vuelve a intentar.
    const [fallida, setFallida] = useState<string | null>(null);
    if (fallida === src) return null;

    return (
        // La API ya entrega WebP en dos tamaños y con caché de un año: next/image volvería a convertirla.
        // eslint-disable-next-line @next/next/no-img-element
        <img
            key={src}
            ref={(img) => {
                // El HTML llega antes que React: si la imagen falló en ese rato, onError no se entera.
                if (img?.complete && img.naturalWidth === 0) setFallida(src);
            }}
            src={src}
            alt=""
            loading={prioritaria ? 'eager' : 'lazy'}
            fetchPriority={prioritaria ? 'high' : 'auto'}
            decoding="async"
            onError={() => setFallida(src)}
            // El contorno separa una portada blanca de la tarjeta, que también es blanca.
            className="absolute inset-0 size-full rounded-[inherit] object-cover outline-1 -outline-offset-1 outline-foreground/15"
        />
    );
}
