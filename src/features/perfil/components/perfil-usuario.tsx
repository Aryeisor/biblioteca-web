'use client';

import { BadgeCheck } from 'lucide-react';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { ComprobandoSesion, useUsuarioActual } from '@/shared/auth/requiere-sesion';
import { SelectorTema } from '@/shared/tema/selector-tema';
import { Pildora } from '@/shared/ui/pildora';

export function PerfilUsuario() {
    const usuario = useUsuarioActual();
    if (!usuario) return <ComprobandoSesion />;

    return (
        <div className="flex flex-col gap-8">
            <section
                aria-labelledby="titulo-datos"
                className="rounded-lg border border-border bg-card p-4 sm:p-6"
            >
                <h2 id="titulo-datos" className="mb-4 text-xl font-semibold">
                    Tus datos
                </h2>
                <dl className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                    <dt className="text-muted-foreground">Nombre</dt>
                    <dd>{usuario.nombre}</dd>
                    <dt className="text-muted-foreground">Correo</dt>
                    <dd className="break-all">{usuario.email}</dd>
                    <dt className="text-muted-foreground">Rol</dt>
                    <dd>
                        <Pildora tono="neutral" icono={BadgeCheck}>
                            {ETIQUETA_ROL[usuario.rol]}
                        </Pildora>
                    </dd>
                </dl>
            </section>

            <section
                aria-labelledby="titulo-apariencia"
                className="rounded-lg border border-border bg-card p-4 sm:p-6"
            >
                <h2 id="titulo-apariencia" className="mb-2 text-xl font-semibold">
                    Apariencia
                </h2>
                <p className="mb-4 text-muted-foreground">
                    Elige cómo quieres ver Nexo Literario. Con Sistema, sigue la configuración de tu
                    dispositivo.
                </p>
                <SelectorTema />
            </section>
        </div>
    );
}
