'use client';

import { BadgeCheck } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useId, useMemo, useState, useTransition } from 'react';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Rol, Usuario } from '@/shared/api/tipos';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { usePermiso } from '@/shared/auth/use-permiso';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { Selector } from '@/shared/forms/selector';
import { iniciales } from '@/shared/lib/iniciales';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { Paginacion } from '@/shared/ui/paginacion';
import { Pildora } from '@/shared/ui/pildora';
import { SinAcceso } from '@/shared/ui/sin-acceso';
import { hrefUsuarios, leerFiltrosUsuarios, type FiltrosUsuarios } from '../filtros';
import { useEliminarUsuario, useUsuarios } from '../queries';
import { DialogoCambiarRol } from './dialogo-cambiar-rol';

const OPCIONES_ROL = [
    { valor: 'todos', etiqueta: 'Todos los roles' },
    { valor: 'lector', etiqueta: ETIQUETA_ROL.lector },
    { valor: 'bibliotecario', etiqueta: ETIQUETA_ROL.bibliotecario },
    { valor: 'admin', etiqueta: ETIQUETA_ROL.admin },
];

export function GestionUsuarios() {
    const permiso = usePermiso('cambiar_rol');
    const router = useRouter();
    const parametros = useSearchParams();
    const filtros = useMemo(() => leerFiltrosUsuarios(parametros), [parametros]);
    const [, iniciarTransicion] = useTransition();
    const [aviso, setAviso] = useState<string | null>(null);
    const id = useId();
    const usuarios = useUsuarios(filtros, permiso.estado === 'permitido');
    const eliminar = useEliminarUsuario();

    const navegar = useCallback(
        (cambios: Partial<FiltrosUsuarios>) =>
            iniciarTransicion(() =>
                router.replace(hrefUsuarios(filtros, cambios), { scroll: false }),
            ),
        [router, filtros],
    );
    const buscar = useCallback((q: string) => navegar({ q }), [navegar]);

    if (permiso.estado === 'cargando') return <ComprobandoSesion />;
    if (permiso.estado === 'denegado') return <SinAcceso />;
    const yo = permiso.usuario;

    function acciones(usuario: Usuario) {
        // La API no deja que el administrador se quite el rol ni se borre: ni se ofrece.
        if (usuario.id === yo.id)
            return <span className="text-sm text-muted-foreground">Tu cuenta</span>;
        return (
            <div className="flex flex-wrap gap-2">
                <DialogoCambiarRol usuario={usuario} alTerminar={setAviso} />
                <DialogoConfirmacion
                    disparador={
                        <Boton variante="fantasma" className="text-destructive">
                            Eliminar<span className="sr-only"> a {usuario.nombre}</span>
                        </Boton>
                    }
                    titulo={`Eliminar a ${usuario.nombre}`}
                    descripcion="Se eliminarán la cuenta y sus sesiones. Esta acción no se puede deshacer."
                    textoConfirmar="Eliminar usuario"
                    textoConfirmando="Eliminando…"
                    alConfirmar={async () => {
                        await eliminar.mutateAsync(usuario.id);
                        setAviso(`${usuario.nombre} fue eliminado.`);
                    }}
                    describirError={(error) =>
                        error instanceof ErrorApi && error.code === 'REGISTRO_RELACIONADO'
                            ? `No se puede eliminar a ${usuario.nombre} porque tiene préstamos registrados.`
                            : mensajeError(error)
                    }
                />
            </div>
        );
    }

    const lista = usuarios.data?.data ?? [];
    const paginacion = usuarios.data?.paginacion;

    return (
        <section aria-labelledby="titulo-usuarios" className="flex flex-col gap-6">
            <div>
                <h2 id="titulo-usuarios" className="text-2xl font-semibold">
                    Usuarios
                </h2>
                <p className="text-muted-foreground">
                    Busca personas por nombre o correo y cambia su rol.
                </p>
            </div>

            <form
                role="search"
                aria-label="Buscar usuarios"
                onSubmit={(evento) => evento.preventDefault()}
                className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"
            >
                <CampoBusqueda
                    id={`${id}-q`}
                    etiqueta="Buscar"
                    placeholder="Nombre o correo"
                    valor={filtros.q}
                    alBuscar={buscar}
                />
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={`${id}-rol`} className="font-medium">
                        Rol
                    </label>
                    <Selector
                        id={`${id}-rol`}
                        valor={filtros.rol ?? 'todos'}
                        opciones={OPCIONES_ROL}
                        alCambiar={(valor) =>
                            navegar({ rol: valor === 'todos' ? null : (valor as Rol) })
                        }
                        className="sm:w-52"
                    />
                </div>
            </form>

            {aviso ? <Aviso tipo="exito">{aviso}</Aviso> : null}

            {usuarios.isPending ? (
                <div role="status" className="flex flex-col gap-3">
                    <span className="sr-only">Cargando usuarios</span>
                    {Array.from({ length: 4 }, (_, i) => (
                        <Esqueleto key={i} className="h-16 w-full" />
                    ))}
                </div>
            ) : usuarios.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar los usuarios. {mensajeError(usuarios.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void usuarios.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : lista.length === 0 ? (
                <EstadoVacio titulo="No hay usuarios con esa búsqueda">
                    Prueba con otro nombre o correo.
                </EstadoVacio>
            ) : (
                <>
                    <p role="status">{pluralizar(paginacion?.total ?? 0, 'usuario', 'usuarios')}</p>

                    {/* Escritorio: tabla (datos tabulares, accesibilidad.md 8). Móvil: tarjetas. */}
                    <table className="hidden w-full text-left md:table">
                        <caption className="sr-only">Usuarios registrados</caption>
                        <thead className="border-b border-border text-sm text-muted-foreground">
                            <tr>
                                <th scope="col" className="py-3 pr-4 font-medium">
                                    Persona
                                </th>
                                <th scope="col" className="py-3 pr-4 font-medium">
                                    Rol
                                </th>
                                <th scope="col" className="py-3 font-medium">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {lista.map((usuario) => (
                                <tr
                                    key={usuario.id}
                                    className="border-b border-border last:border-b-0"
                                >
                                    <th scope="row" className="py-3 pr-4 font-normal">
                                        <div className="flex items-center gap-3">
                                            <span
                                                aria-hidden
                                                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-sm font-semibold text-avatar-foreground"
                                            >
                                                {iniciales(usuario.nombre)}
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block truncate font-semibold">
                                                    {usuario.nombre}
                                                </span>
                                                <span className="block truncate text-sm text-muted-foreground">
                                                    {usuario.email}
                                                </span>
                                            </span>
                                        </div>
                                    </th>
                                    <td className="py-3 pr-4">
                                        <Pildora tono="neutral" icono={BadgeCheck}>
                                            {ETIQUETA_ROL[usuario.rol]}
                                        </Pildora>
                                    </td>
                                    <td className="py-3">{acciones(usuario)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <ul className="flex flex-col gap-3 md:hidden">
                        {lista.map((usuario) => (
                            <li
                                key={usuario.id}
                                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground"
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        aria-hidden
                                        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-sm font-semibold text-avatar-foreground"
                                    >
                                        {iniciales(usuario.nombre)}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">
                                            {usuario.nombre}
                                        </span>
                                        <span className="block truncate text-sm text-muted-foreground">
                                            {usuario.email}
                                        </span>
                                    </span>
                                    <Pildora tono="neutral" icono={BadgeCheck}>
                                        {ETIQUETA_ROL[usuario.rol]}
                                    </Pildora>
                                </div>
                                {acciones(usuario)}
                            </li>
                        ))}
                    </ul>

                    {paginacion ? (
                        <Paginacion
                            pagina={paginacion.pagina}
                            totalPaginas={paginacion.totalPaginas}
                            hrefPagina={(pagina) => hrefUsuarios(filtros, { pagina })}
                        />
                    ) : null}
                </>
            )}
        </section>
    );
}
