'use client';

import { UserCheck } from 'lucide-react';
import { useId, useState } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Usuario } from '@/shared/api/tipos';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { iniciales } from '@/shared/lib/iniciales';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { useBuscarUsuarios } from '../queries';

/** Paso 1 del mostrador: buscar a la persona que se está atendiendo. */
export function BuscadorLectores({ alElegir }: { alElegir: (usuario: Usuario) => void }) {
    const [q, setQ] = useState('');
    const resultado = useBuscarUsuarios(q);
    const id = useId();
    const lista = resultado.data?.data ?? [];

    return (
        <div className="flex flex-col gap-4">
            <form
                role="search"
                aria-label="Buscar lector"
                onSubmit={(e) => e.preventDefault()}
                className="max-w-xl"
            >
                <CampoBusqueda
                    id={`${id}-q`}
                    etiqueta="Buscar lector"
                    placeholder="Nombre o correo"
                    valor={q}
                    alBuscar={setQ}
                />
            </form>

            {q === '' ? (
                <EstadoVacio titulo="Busca a un lector para empezar">
                    Escribe su nombre o correo.
                </EstadoVacio>
            ) : resultado.isPending ? (
                <div role="status" className="flex flex-col gap-2">
                    <span className="sr-only">Buscando</span>
                    <Esqueleto className="h-16 w-full" />
                    <Esqueleto className="h-16 w-full" />
                </div>
            ) : resultado.isError ? (
                <Aviso tipo="error">{mensajeError(resultado.error)}</Aviso>
            ) : lista.length === 0 ? (
                <EstadoVacio titulo="No hay usuarios con esa búsqueda">
                    Prueba con otro nombre o correo.
                </EstadoVacio>
            ) : (
                <ul className="flex flex-col gap-2" aria-busy={resultado.isFetching}>
                    {lista.map((usuario) => (
                        <li
                            key={usuario.id}
                            className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground"
                        >
                            <span
                                aria-hidden
                                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-sm font-semibold text-avatar-foreground"
                            >
                                {iniciales(usuario.nombre)}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-semibold">
                                    {usuario.nombre}
                                </span>
                                <span className="block truncate text-sm text-muted-foreground">
                                    {usuario.email} · {ETIQUETA_ROL[usuario.rol]}
                                </span>
                            </span>
                            <Boton variante="secundario" onClick={() => alElegir(usuario)}>
                                <UserCheck aria-hidden className="size-4" />
                                Atender<span className="sr-only"> a {usuario.nombre}</span>
                            </Boton>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
