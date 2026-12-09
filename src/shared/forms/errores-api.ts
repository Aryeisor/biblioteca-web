import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ErrorApi } from '@/shared/api/errores';

/**
 * Pinta los `errores[]` de un 400 junto a cada campo del formulario y pone el foco en el primero.
 * Devuelve el primer error que no corresponde a ningún campo (por ejemplo `body`) para mostrarlo
 * como aviso general, o null.
 */
export function aplicarErroresApi<T extends FieldValues>(
    error: unknown,
    setError: UseFormSetError<T>,
    campos: readonly Path<T>[],
): string | null {
    if (!(error instanceof ErrorApi) || !error.errores) return null;

    let general: string | null = null;
    let enfocado = false;
    for (const { campo, mensaje } of error.errores) {
        const nombre = campos.find((c) => c === campo);
        if (nombre) {
            setError(nombre, { type: 'server', message: mensaje }, { shouldFocus: !enfocado });
            enfocado = true;
        } else {
            general ??= mensaje;
        }
    }
    return general;
}
