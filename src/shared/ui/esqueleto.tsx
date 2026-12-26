import { cn } from '@/shared/lib/cn';

/** Bloque gris que pulsa mientras carga (`secondary`: en oscuro, `muted` no se ve sobre una tarjeta). Es decorativo: el texto para lectores va aparte. */
export function Esqueleto({ className }: { className?: string }) {
    return <div aria-hidden className={cn('animate-pulse rounded-md bg-secondary', className)} />;
}
