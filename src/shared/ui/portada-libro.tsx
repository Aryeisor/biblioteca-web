import type { Libro } from '@/shared/api/tipos';
import { cn } from '@/shared/lib/cn';
import { ImagenPortada } from './imagen-portada';

const TONOS = [
    'bg-portada-1 text-portada-1-foreground',
    'bg-portada-2 text-portada-2-foreground',
    'bg-portada-3 text-portada-3-foreground',
    'bg-portada-4 text-portada-4-foreground',
] as const;

interface Props {
    id: number;
    titulo: string;
    /** Obligatoria a propósito: quien dibuje un libro no puede olvidar pasarla. */
    portada: Libro['portada'];
    /** El tamaño de 600 px, para el detalle. Ahí es la imagen principal de la página. */
    grande?: boolean;
    className?: string;
}

/**
 * Portada 2:3. Debajo siempre está la generada (un color y la inicial del título); la imagen, si el
 * libro tiene, la tapa al cargar. Así la espera y el fallo no dejan un hueco ni mueven la página.
 * Es decorativa (el título ya está como texto al lado): va oculta para lectores de pantalla.
 */
export function PortadaLibro({ id, titulo, portada, grande = false, className }: Props) {
    const inicial = titulo.trim().charAt(0).toLocaleUpperCase('es') || '?';
    const tono = TONOS[id % TONOS.length] ?? TONOS[0];

    return (
        <div
            aria-hidden
            className={cn(
                'relative flex aspect-[2/3] shrink-0 items-center justify-center rounded-md font-titulo text-4xl font-semibold select-none',
                tono,
                className,
            )}
        >
            {inicial}
            {portada ? (
                <ImagenPortada src={grande ? portada.grande : portada.mini} prioritaria={grande} />
            ) : null}
        </div>
    );
}
