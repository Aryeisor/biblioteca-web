'use client';

import { BadgeCheck, LockKeyhole, Palette, UserRound, UserX, type LucideIcon } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Tabs } from 'radix-ui';
import { ComprobandoSesion, useUsuarioActual } from '@/shared/auth/requiere-sesion';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { iniciales } from '@/shared/lib/iniciales';
import { SelectorTema } from '@/shared/tema/selector-tema';
import { Pildora } from '@/shared/ui/pildora';
import { EliminarCuenta } from './eliminar-cuenta';
import { FormularioDatos } from './formulario-datos';
import { FormularioPassword } from './formulario-password';

type IdSeccion = 'datos' | 'seguridad' | 'apariencia' | 'cuenta';

const SECCIONES: readonly {
    id: IdSeccion;
    etiqueta: string;
    icono: LucideIcon;
    descripcion: string;
}[] = [
    { id: 'datos', etiqueta: 'Tus datos', icono: UserRound, descripcion: 'Tu nombre y tu correo.' },
    {
        id: 'seguridad',
        etiqueta: 'Seguridad',
        icono: LockKeyhole,
        descripcion:
            'Al cambiar tu contraseña, cerramos tu sesión en los demás dispositivos. Aquí sigues conectado.',
    },
    {
        id: 'apariencia',
        etiqueta: 'Apariencia',
        icono: Palette,
        descripcion:
            'Elige cómo quieres ver Nexo Literario. Con Sistema, sigue la configuración de tu dispositivo.',
    },
    {
        id: 'cuenta',
        etiqueta: 'Cuenta',
        icono: UserX,
        descripcion:
            'Eliminar tu cuenta es definitivo. Si tienes préstamos registrados, aunque ya los hayas devuelto, no se puede eliminar.',
    },
];

function leerSeccion(valor: string | null): IdSeccion {
    return SECCIONES.some((s) => s.id === valor) ? (valor as IdSeccion) : 'datos';
}

/**
 * Ajustes en pestañas verticales: una sección a la vez (referencia: "Vertical Settings Tabs" de
 * 21st.dev). La sección vive en la URL (?seccion=seguridad): se comparte y sobrevive a la recarga.
 * Radix Tabs aporta los roles tablist/tab/tabpanel y las flechas del teclado.
 */
export function PerfilUsuario() {
    const usuario = useUsuarioActual();
    const router = useRouter();
    const ruta = usePathname();
    const seccion = leerSeccion(useSearchParams().get('seccion'));

    if (!usuario) return <ComprobandoSesion />;

    return (
        <div className="overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
            {/* Cabecera con identidad (tomada del menú "Dropdown" de 21st.dev). */}
            <div className="flex items-center gap-4 border-b border-border p-4 sm:p-6">
                <span
                    aria-hidden
                    className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-xl font-semibold text-avatar-foreground"
                >
                    {iniciales(usuario.nombre)}
                </span>
                <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{usuario.nombre}</p>
                    <p className="truncate text-sm text-muted-foreground">{usuario.email}</p>
                </div>
                <Pildora tono="neutral" icono={BadgeCheck} className="ml-auto shrink-0">
                    {ETIQUETA_ROL[usuario.rol]}
                </Pildora>
            </div>

            <Tabs.Root
                value={seccion}
                onValueChange={(valor) =>
                    router.replace(valor === 'datos' ? ruta : `${ruta}?seccion=${valor}`, {
                        scroll: false,
                    })
                }
                orientation="vertical"
                className="flex flex-col md:flex-row"
            >
                <Tabs.List
                    aria-label="Secciones del perfil"
                    // Móvil: cuadrícula de 2 × 2 (todas visibles, sin deslizar). Escritorio: columna.
                    className="grid shrink-0 grid-cols-2 gap-1 border-b border-border p-2 md:flex md:w-56 md:flex-col md:border-r md:border-b-0 md:p-4"
                >
                    {SECCIONES.map(({ id, etiqueta, icono: Icono }) => (
                        <Tabs.Trigger
                            key={id}
                            value={id}
                            className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground data-[state=active]:bg-secondary data-[state=active]:font-semibold data-[state=active]:text-foreground md:border-l-2 md:border-transparent md:data-[state=active]:border-primary"
                        >
                            <Icono aria-hidden className="size-4 shrink-0" />
                            {etiqueta}
                        </Tabs.Trigger>
                    ))}
                </Tabs.List>

                {SECCIONES.map(({ id, etiqueta, descripcion }) => (
                    <Tabs.Content
                        key={id}
                        value={id}
                        className="min-w-0 flex-1 p-4 focus-visible:shadow-none sm:p-6 md:p-8"
                    >
                        <div className="mb-6 border-b border-border pb-4">
                            <h2 className="text-xl font-semibold">{etiqueta}</h2>
                            <p className="mt-1 text-muted-foreground">{descripcion}</p>
                        </div>
                        <div className="max-w-md">
                            {id === 'datos' ? <FormularioDatos usuario={usuario} /> : null}
                            {id === 'seguridad' ? <FormularioPassword /> : null}
                            {id === 'apariencia' ? <SelectorTema /> : null}
                            {id === 'cuenta' ? <EliminarCuenta usuario={usuario} /> : null}
                        </div>
                    </Tabs.Content>
                ))}
            </Tabs.Root>
        </div>
    );
}
