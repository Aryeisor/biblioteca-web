import { cn } from '@/shared/lib/cn';

const TONOS = [
    'bg-portada-1 text-portada-1-foreground',
    'bg-portada-2 text-portada-2-foreground',
    'bg-portada-3 text-portada-3-foreground',
    'bg-portada-4 text-portada-4-foreground',
] as const;

interface Props {
    id: number;
    titulo: string;
    className?: string;
}

/**
 * Portada 3:4 generada: la API no tiene imágenes. Es decorativa (el título ya está como texto al
 * lado), por eso va oculta para lectores de pantalla. Si un día la API entrega portadas, solo
 * cambia este componente (se agrega una prop `urlImagen`) y la tarjeta no se toca.
 */
export function PortadaLibro({ id, titulo, className }: Props) {
    const inicial = titulo.trim().charAt(0).toLocaleUpperCase('es') || '?';
    const tono = TONOS[id % TONOS.length] ?? TONOS[0];

    return (
        <div
            aria-hidden
            className={cn(
                'flex aspect-[3/4] shrink-0 items-center justify-center rounded-md font-titulo text-4xl font-semibold select-none',
                tono,
                className,
            )}
        >
            {inicial}
        </div>
    );
}
