'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useSesion } from '@/shared/auth/sesion';
import { Boton, estilosBoton } from './boton';
import { Esqueleto } from './esqueleto';

/** Lado derecho del encabezado según la sesión. En F3.2 pasa al menú de cuenta. */
export function AccionesCuenta() {
    const { sesion, salir } = useSesion();
    const [saliendo, setSaliendo] = useState(false);

    // Mientras se resuelve la sesión: esqueleto, para no saltar de "Iniciar sesión" a "Hola, Ana".
    if (sesion.estado === 'cargando') {
        return <Esqueleto className="h-11 w-44" />;
    }

    if (sesion.estado === 'anonimo') {
        return (
            <div className="flex items-center gap-2">
                <Link href="/login" className={estilosBoton({ variante: 'secundario' })}>
                    Iniciar sesión
                </Link>
                <Link href="/registro" className={estilosBoton({ variante: 'destacado' })}>
                    Crear cuenta
                </Link>
            </div>
        );
    }

    async function alSalir() {
        setSaliendo(true);
        try {
            await salir();
        } finally {
            // Recarga completa: borra TODO lo que quedó en memoria del usuario (formularios ocultos
            // por <Activity>, caché de datos, el token). Lo recomienda la guía "Preserving UI state".
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarga completa a propósito
            window.location.assign('/');
        }
    }

    return (
        <div className="flex items-center gap-2">
            <span className="max-w-40 truncate text-sm text-muted-foreground">
                {sesion.usuario.nombre}
            </span>
            <Boton variante="secundario" cargando={saliendo} onClick={alSalir}>
                Cerrar sesión
            </Boton>
        </div>
    );
}
