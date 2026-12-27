'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useId, useMemo, useState, useTransition } from 'react';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { puede } from '@/shared/auth/permisos';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { usePermiso } from '@/shared/auth/use-permiso';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { hrefBusqueda, leerBusqueda } from '@/shared/lib/filtros-busqueda';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso, type TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { Paginacion } from '@/shared/ui/paginacion';
import { PortadaLibro } from '@/shared/ui/portada-libro';
import { SinAcceso } from '@/shared/ui/sin-acceso';
import { useEliminarLibro, useLibrosGestion } from '../queries';
import { DialogoPortada } from './dialogo-portada';
import { DialogoStock } from './dialogo-stock';
import { DisponibilidadLibro } from './disponibilidad-libro';
import { FormularioLibro } from './formulario-libro';

const BASE = '/panel/libros';

export function GestionLibros({ alCambiar }: { alCambiar: () => Promise<void> }) {
    const permiso = usePermiso('gestionar_catalogo');
    const router = useRouter();
    const parametros = useSearchParams();
    const filtros = useMemo(() => leerBusqueda(parametros), [parametros]);
    const [, iniciarTransicion] = useTransition();
    const [aviso, setAviso] = useState<{ tipo: TipoAviso; texto: string } | null>(null);
    const id = useId();
    const libros = useLibrosGestion(filtros, permiso.estado === 'permitido');
    const eliminar = useEliminarLibro();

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

    const lista = libros.data?.data ?? [];
    const paginacion = libros.data?.paginacion;

    return (
        <section aria-labelledby="titulo-gestion-libros" className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2 id="titulo-gestion-libros" className="text-2xl font-semibold">
                        Libros
                    </h2>
                    <p className="text-muted-foreground">
                        Agrega libros, corrige sus datos y ajusta los ejemplares.
                    </p>
                </div>
                <FormularioLibro
                    libro={null}
                    alGuardar={exito}
                    disparador={
                        <Boton>
                            <Plus aria-hidden className="size-4" />
                            Agregar libro
                        </Boton>
                    }
                />
            </div>

            <form
                role="search"
                aria-label="Buscar libros"
                onSubmit={(e) => e.preventDefault()}
                className="max-w-xl"
            >
                <CampoBusqueda
                    id={`${id}-q`}
                    etiqueta="Buscar"
                    placeholder="Título, autor o ISBN"
                    valor={filtros.q}
                    alBuscar={buscar}
                />
            </form>

            {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

            {libros.isPending ? (
                <div role="status" className="flex flex-col gap-2">
                    <span className="sr-only">Cargando libros</span>
                    <Esqueleto className="h-20 w-full" />
                    <Esqueleto className="h-20 w-full" />
                </div>
            ) : libros.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar los libros. {mensajeError(libros.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void libros.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : lista.length === 0 ? (
                <EstadoVacio
                    titulo={
                        filtros.q ? 'No encontramos libros con esa búsqueda' : 'Aún no hay libros'
                    }
                >
                    {filtros.q
                        ? 'Prueba con otras palabras.'
                        : 'Agrega el primero con el botón de arriba.'}
                </EstadoVacio>
            ) : (
                <>
                    <p role="status">{pluralizar(paginacion?.total ?? 0, 'libro', 'libros')}</p>
                    <ul className="flex flex-col gap-2">
                        {lista.map((libro: Libro) => (
                            <li
                                key={libro.id}
                                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground lg:flex-row lg:items-center"
                            >
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                    <PortadaLibro
                                        id={libro.id}
                                        titulo={libro.titulo}
                                        portada={libro.portada}
                                        className="w-10 text-lg"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{libro.titulo}</p>
                                        <p className="truncate text-sm text-muted-foreground">
                                            {libro.autor}
                                            {libro.isbn ? (
                                                <span className="font-mono">
                                                    {' '}
                                                    · ISBN {libro.isbn}
                                                </span>
                                            ) : null}
                                        </p>
                                        <div className="mt-1">
                                            <DisponibilidadLibro stock={libro.stock} />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <FormularioLibro
                                        libro={libro}
                                        alGuardar={exito}
                                        disparador={
                                            <Boton variante="secundario">
                                                <Pencil aria-hidden className="size-4" />
                                                Editar
                                                <span className="sr-only"> «{libro.titulo}»</span>
                                            </Boton>
                                        }
                                    />
                                    <DialogoStock libro={libro} alGuardar={exito} />
                                    <DialogoPortada libro={libro} alGuardar={exito} />
                                    {puedeEliminar ? (
                                        <DialogoConfirmacion
                                            disparador={
                                                <Boton
                                                    variante="fantasma"
                                                    className="text-destructive"
                                                >
                                                    <Trash2 aria-hidden className="size-4" />
                                                    Eliminar
                                                    <span className="sr-only">
                                                        {' '}
                                                        «{libro.titulo}»
                                                    </span>
                                                </Boton>
                                            }
                                            titulo={`Eliminar «${libro.titulo}»`}
                                            descripcion="Esta acción no se puede deshacer."
                                            textoConfirmar="Eliminar libro"
                                            textoConfirmando="Eliminando…"
                                            alConfirmar={async () => {
                                                await eliminar.mutateAsync(libro.id);
                                                await exito(`«${libro.titulo}» fue eliminado.`);
                                            }}
                                            describirError={(error) =>
                                                error instanceof ErrorApi &&
                                                error.code === 'REGISTRO_RELACIONADO'
                                                    ? `No se puede eliminar «${libro.titulo}» porque tiene préstamos registrados, incluso ya devueltos.`
                                                    : mensajeError(error)
                                            }
                                        />
                                    ) : null}
                                </div>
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
