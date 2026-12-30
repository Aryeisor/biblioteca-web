'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Prestamo } from '@/shared/api/tipos';
import type { TipoAviso } from '@/shared/ui/aviso';
import { useDevolver } from './queries';

/**
 * Recibir un libro desde una lista (mostrador y vencidos): qué filas están en curso, qué decirle al
 * bibliotecario y adónde va el foco. `titulo` se pone en el encabezado de la lista; las filas son
 * `<li tabIndex={-1}>`. `alCambiarStock` vacía la caché de libros del servidor (Server Action que
 * pasa la página).
 */
export function useRecibirDevolucion(alCambiarStock: () => Promise<void>) {
    const devolver = useDevolver();
    const titulo = useRef<HTMLHeadingElement>(null);
    const [aviso, setAviso] = useState<{ tipo: TipoAviso; texto: string } | null>(null);
    // Varias a la vez: se puede pulsar otra fila sin esperar a la primera.
    const [devolviendo, setDevolviendo] = useState<readonly number[]>([]);

    // La página puede quedar oculta (<Activity>) y volver: el aviso no debe reaparecer.
    useLayoutEffect(() => () => setAviso(null), []);

    /**
     * La fila va a desaparecer con su botón: el foco pasa a la siguiente, a la anterior o al título
     * (accesibilidad.md, sección 3). Si la persona ya está en otro sitio, no se le mueve.
     */
    function moverFoco(boton: HTMLButtonElement) {
        const fila = boton.closest('li');
        // La fila entera, no solo el botón: otra devolución pudo dejar el foco en ella.
        if (!fila?.contains(document.activeElement)) return;
        const vecina = fila.nextElementSibling ?? fila.previousElementSibling;
        (vecina instanceof HTMLElement ? vecina : titulo.current)?.focus();
    }

    async function recibir(prestamo: Prestamo, boton: HTMLButtonElement) {
        setAviso(null);
        setDevolviendo((ids) => [...ids, prestamo.id]);
        try {
            await devolver.mutateAsync(prestamo.id);
            setAviso({ tipo: 'exito', texto: `«${prestamo.libro}» devuelto.` });
            moverFoco(boton);
        } catch (error) {
            // El 409 dice que otra persona lo recibió antes: la fila también se va.
            if (error instanceof ErrorApi && error.status === 409) {
                setAviso({ tipo: 'info', texto: 'Este préstamo ya estaba devuelto.' });
                moverFoco(boton);
            } else {
                setAviso({ tipo: 'error', texto: mensajeError(error) });
            }
        } finally {
            setDevolviendo((ids) => ids.filter((id) => id !== prestamo.id));
            await alCambiarStock();
        }
    }

    return { aviso, devolviendo, titulo, recibir };
}
