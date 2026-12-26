import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/shared/lib/cn';
import { estilosBoton } from './boton';

interface Props {
    pagina: number;
    totalPaginas: number;
    /** URL de una página, conservando los filtros. */
    hrefPagina: (pagina: number) => string;
}

/** Paginación por número de página (catálogo, autores, usuarios). Con 1 sola página no se muestra. */
export function Paginacion({ pagina, totalPaginas, hrefPagina }: Props) {
    if (totalPaginas <= 1) return null;

    const hayAnterior = pagina > 1;
    const haySiguiente = pagina < totalPaginas;
    const estilos = estilosBoton({ variante: 'secundario' });
    const inactivo = 'pointer-events-none opacity-50';

    return (
        <nav
            aria-label="Paginación"
            className="mt-8 flex flex-wrap items-center justify-between gap-2 sm:gap-4"
        >
            {hayAnterior ? (
                <Link href={hrefPagina(pagina - 1)} className={estilos}>
                    <ChevronLeft aria-hidden className="size-4" />
                    Anterior
                </Link>
            ) : (
                <span aria-disabled className={cn(estilos, inactivo)}>
                    <ChevronLeft aria-hidden className="size-4" />
                    Anterior
                </span>
            )}

            {/* En móvil va en su propia línea: junto a los botones no cabe a 320 px. */}
            <p className="text-sm text-muted-foreground max-sm:order-first max-sm:w-full max-sm:text-center">
                Página {Math.min(pagina, totalPaginas)} de {totalPaginas}
            </p>

            {haySiguiente ? (
                <Link href={hrefPagina(pagina + 1)} className={estilos}>
                    Siguiente
                    <ChevronRight aria-hidden className="size-4" />
                </Link>
            ) : (
                <span aria-disabled className={cn(estilos, inactivo)}>
                    Siguiente
                    <ChevronRight aria-hidden className="size-4" />
                </span>
            )}
        </nav>
    );
}
