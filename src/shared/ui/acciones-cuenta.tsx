'use client';

import Link from 'next/link';
import { useSesion } from '@/shared/auth/sesion';
import { SelectorTema } from '@/shared/tema/selector-tema';
import { estilosBoton } from './boton';
import { Esqueleto } from './esqueleto';
import { MenuCuenta } from './menu-cuenta';

/** Lado derecho del encabezado en escritorio, según la sesión. */
export function AccionesCuenta() {
    const { sesion } = useSesion();

    // Mientras se resuelve la sesión: esqueleto, para no saltar de "Iniciar sesión" al nombre.
    if (sesion.estado === 'cargando') {
        return <Esqueleto className="h-11 w-44" />;
    }

    if (sesion.estado === 'anonimo') {
        return (
            <div className="flex items-center gap-2">
                {/* Sin sesión no hay perfil: el tema se elige aquí. Con sesión, en "Mi perfil". */}
                <SelectorTema variante="iconos" />
                <Link href="/login" className={estilosBoton({ variante: 'secundario' })}>
                    Iniciar sesión
                </Link>
                <Link href="/registro" className={estilosBoton({ variante: 'destacado' })}>
                    Crear cuenta
                </Link>
            </div>
        );
    }

    return <MenuCuenta usuario={sesion.usuario} />;
}
