import { cn } from '@/shared/lib/cn';

/** Bloque gris que pulsa mientras carga. Es decorativo: el texto para lectores va aparte. */
export function Esqueleto({ className }: { className?: string }) {
    return <div aria-hidden className={cn('animate-pulse rounded-md bg-muted', className)} />;
}
