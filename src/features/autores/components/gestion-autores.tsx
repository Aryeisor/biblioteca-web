'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useId, useMemo, useState, useTransition } from 'react';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Autor } from '@/shared/api/tipos';
import { puede } from '@/shared/auth/permisos';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { usePermiso } from '@/shared/auth/use-permiso';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { hrefBusqueda, leerBusqueda } from '@/shared/lib/filtros-busqueda';
import { iniciales } from '@/shared/lib/iniciales';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso, type TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { Paginacion } from '@/shared/ui/paginacion';
import { SinAcceso } from '@/shared/ui/sin-acceso';
import { useAutoresGestion, useEliminarAutor } from '../queries';
import { FormularioAutor } from './formulario-autor';

const BASE = '/panel/autores';

export function GestionAutores({ alCambiar }: { alCambiar: () => Promise<void> }) {
    const permiso = usePermiso('gestionar_catalogo');
    const router = useRouter();
    const parametros = useSearchParams();
    const filtros = useMemo(() => leerBusqueda(parametros), [parametros]);
    const [, iniciarTransicion] = useTransition();
    const [aviso, setAviso] = useState<{ tipo: TipoAviso; texto: string } | null>(null);
    const id = useId();
    const autores = useAutoresGestion(filtros, permiso.estado === 'permitido');
    const eliminar = useEliminarAutor();

    const buscar = useCallback(
        (q: string) =>
            iniciarTransicion(() =>
                router.replace(hrefBusqueda(BASE, filtros, { q }), { scroll: false }),
            ),
        [router, filtros],
    );

    if (permiso.estado === 'cargando') return <ComprobandoSesion />;
    if (permiso.estado === 'denegado') return <SinAcceso />;
    const puedeEliminar = puede(permiso.usuario.rol, 'eliminar_del_catalogo');

    async function exito(texto: string) {
        setAviso({ tipo: 'exito', texto });
        await alCambiar();
    }

    function acciones(autor: Autor) {
        return (
            <div className="flex flex-wrap gap-2">
                <FormularioAutor
                    autor={autor}
                    alGuardar={exito}
                    disparador={
                        <Boton variante="secundario">
                            <Pencil aria-hidden className="size-4" />
                            Editar<span className="sr-only"> a {autor.nombre}</span>
                        </Boton>
                    }
                />
                {/* Eliminar es solo del administrador: al bibliotecario ni se le muestra. */}
                {puedeEliminar ? (
                    <DialogoConfirmacion
                        disparador={
                            <Boton variante="fantasma" className="text-destructive">
                                <Trash2 aria-hidden className="size-4" />
                                Eliminar<span className="sr-only"> a {autor.nombre}</span>
                            </Boton>
                        }
                        titulo={`Eliminar a ${autor.nombre}`}
                        descripcion="Esta acción no se puede deshacer."
                        textoConfirmar="Eliminar autor"
                        textoConfirmando="Eliminando…"
                        alConfirmar={async () => {
                            await eliminar.mutateAsync(autor.id);
                            await exito(`${autor.nombre} fue eliminado.`);
                        }}
                        describirError={(error) =>
                            error instanceof ErrorApi && error.code === 'REGISTRO_RELACIONADO'
                                ? `No se puede eliminar a ${autor.nombre} porque tiene libros en el catálogo.`
                                : mensajeError(error)
                        }
                    />
                ) : null}
            </div>
        );
    }

    const lista = autores.data?.data ?? [];
    const paginacion = autores.data?.paginacion;

    return (
        <section aria-labelledby="titulo-gestion-autores" className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2 id="titulo-gestion-autores" className="text-2xl font-semibold">
                        Autores
                    </h2>
                    <p className="text-muted-foreground">
                        Agrega y corrige los autores del catálogo.
                    </p>
                </div>
                <FormularioAutor
                    autor={null}
                    alGuardar={exito}
                    disparador={
                        <Boton>
                            <Plus aria-hidden className="size-4" />
                            Agregar autor
                        </Boton>
                    }
                />
            </div>

            <form
                role="search"
                aria-label="Buscar autores"
                onSubmit={(e) => e.preventDefault()}
                className="max-w-xl"
            >
                <CampoBusqueda
                    id={`${id}-q`}
                    etiqueta="Buscar"
                    placeholder="Nombre del autor"
                    valor={filtros.q}
                    alBuscar={buscar}
                />
            </form>

            {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

            {autores.isPending ? (
                <div role="status" className="flex flex-col gap-2">
                    <span className="sr-only">Cargando autores</span>
                    <Esqueleto className="h-16 w-full" />
                    <Esqueleto className="h-16 w-full" />
                </div>
            ) : autores.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar los autores. {mensajeError(autores.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void autores.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : lista.length === 0 ? (
                <EstadoVacio
                    titulo={
                        filtros.q ? 'No encontramos autores con esa búsqueda' : 'Aún no hay autores'
                    }
                >
                    {filtros.q
                        ? 'Revisa el nombre o prueba con una parte.'
                        : 'Agrega el primero con el botón de arriba.'}
                </EstadoVacio>
            ) : (
                <>
                    <p role="status">{pluralizar(paginacion?.total ?? 0, 'autor', 'autores')}</p>
                    <ul className="flex flex-col gap-2">
                        {lista.map((autor) => (
                            <li
                                key={autor.id}
                                className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground"
                            >
                                <span
                                    aria-hidden
                                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-sm font-semibold text-avatar-foreground"
                                >
                                    {iniciales(autor.nombre)}
                                </span>
                                <span className="min-w-0 flex-1 truncate font-semibold">
                                    {autor.nombre}
                                </span>
                                {acciones(autor)}
                            </li>
                        ))}
                    </ul>
                    {paginacion ? (
                        <Paginacion
                            pagina={paginacion.pagina}
                            totalPaginas={paginacion.totalPaginas}
                            hrefPagina={(pagina) => hrefBusqueda(BASE, filtros, { pagina })}
                        />
                    ) : null}
                </>
            )}
        </section>
    );
}
