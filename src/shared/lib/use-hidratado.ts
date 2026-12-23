import { useSyncExternalStore } from 'react';

const sinSuscripcion = () => () => {};

/**
 * false en el servidor y durante la hidratación; true después. Para lo que depende del navegador
 * (sesión, caché de consultas): si el bloque llega tarde por un <Suspense>, el cliente ya sabe
 * quién eres y su primer render no coincidiría con el HTML del servidor (error de hidratación).
 */
export function useHidratado(): boolean {
    return useSyncExternalStore(
        sinSuscripcion,
        () => true,
        () => false,
    );
}
