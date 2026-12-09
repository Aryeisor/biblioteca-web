import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Une clases y resuelve conflictos de Tailwind (la última gana: "px-2 px-4" → "px-4"). */
export function cn(...clases: ClassValue[]): string {
    return twMerge(clsx(clases));
}
