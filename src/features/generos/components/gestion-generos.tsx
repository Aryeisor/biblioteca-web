'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { GeneroConLibros } from '@/shared/api/tipos';
import { puede } from '@/shared/auth/permisos';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { usePermiso } from '@/shared/auth/use-permiso';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso, type TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { SinAcceso } from '@/shared/ui/sin-acceso';
import { useEliminarGenero, useGenerosGestion } from '../queries';
import { FormularioGenero } from './formulario-genero';

/**
 * shortcut: sin búsqueda ni paginación, porque la API entrega todos y son pocos. Con más de ~40,
 * agregar un filtro por nombre en el navegador.
 */
export function GestionGeneros({ alCambiar }: { alCambiar: () => Promise<void> }) {
    const permiso = usePermiso('gestionar_catalogo');
    const [aviso, setAviso] = useState<{ tipo: TipoAviso; texto: string } | null>(null);
    const generos = useGenerosGestion(permiso.estado === 'permitido');
    const eliminar = useEliminarGenero();
    const titulo = useRef<HTMLHeadingElement>(null);
    const filas = useRef<HTMLUListElement>(null);
    /** El género cuya fila o cuyo botón «Eliminar» va a desaparecer al releer la lista. */
    const seVa = useRef<{ id: number; indice: number } | null>(null);
    const datos = generos.data?.data;

    // Al releer la lista desaparece el botón que tenía el foco: se pasa a la fila que ocupa su lugar
    // o, si no queda ninguna, al título (accesibilidad.md, sección 3).
    useEffect(() => {
        if (!seVa.current || !datos) return;
        const { id, indice } = seVa.current;
        if (datos.some((genero) => genero.id === id && genero.libros_count === 0)) return;
        seVa.current = null;
        const fila = filas.current?.children[Math.min(indice, datos.length - 1)];
        (fila instanceof HTMLElement ? fila : titulo.current)?.focus();
    }, [datos]);

    if (permiso.estado === 'cargando') return <ComprobandoSesion />;
    if (permiso.estado === 'denegado') return <SinAcceso />;
    const lista = datos ?? [];
    const puedeEliminar = puede(permiso.usuario.rol, 'eliminar_del_catalogo');

    async function exito(texto: string) {
        setAviso({ tipo: 'exito', texto });
        await alCambiar();
    }
    function moverFoco(id: number) {
        seVa.current = { id, indice: lista.findIndex((genero) => genero.id === id) };
    }
    function noExiste(genero: GeneroConLibros) {
        moverFoco(genero.id);
        setAviso({ tipo: 'error', texto: `«${genero.nombre}» ya no existe: alguien lo eliminó.` });
    }
    async function borrar({ id, nombre }: GeneroConLibros) {
        try {
            await eliminar.mutateAsync(id);
        } catch (error) {
            // Alguien se lo puso a un libro después de cargar esta lista. Se avisa en la página: al
            // releerla desaparece «Eliminar», y con él este diálogo.
            if (error instanceof ErrorApi && error.code === 'REGISTRO_RELACIONADO') {
                moverFoco(id);
                setAviso({
                    tipo: 'error',
                    texto: `No se puede eliminar «${nombre}» porque ya tiene libros.`,
                });
                return;
            }
            // Un 404: ya no estaba. El resultado es el que se quería.
            if (!(error instanceof ErrorApi && error.status === 404)) throw error;
        }
        moverFoco(id);
        await exito(`«${nombre}» fue eliminado.`);
    }

    function acciones(genero: GeneroConLibros) {
        return (
            <div className="flex flex-wrap gap-2">
                <FormularioGenero
                    genero={genero}
                    alGuardar={exito}
                    alNoExistir={noExiste}
                    disparador={
                        <Boton variante="secundario">
                            <Pencil aria-hidden className="size-4" />
                            Renombrar <span className="sr-only">{genero.nombre}</span>
                        </Boton>
                    }
                />
                {/* Solo se ofrece lo que puede salir bien: la API no borra un género con libros. */}
                {puedeEliminar && genero.libros_count === 0 ? (
                    <DialogoConfirmacion
                        disparador={
                            <Boton variante="fantasma" className="text-destructive">
                                <Trash2 aria-hidden className="size-4" />
                                Eliminar <span className="sr-only">{genero.nombre}</span>
                            </Boton>
                        }
                        titulo={`Eliminar «${genero.nombre}»`}
                        descripcion="Esta acción no se puede deshacer."
                        textoConfirmar="Eliminar género"
                        textoConfirmando="Eliminando…"
                        alConfirmar={() => borrar(genero)}
                    />
                ) : null}
            </div>
        );
    }

    return (
        <section aria-labelledby="titulo-gestion-generos" className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2
                        ref={titulo}
                        tabIndex={-1}
                        id="titulo-gestion-generos"
                        className="text-2xl font-semibold"
                    >
                        Géneros
                    </h2>
                    <p className="text-muted-foreground">
                        Agrega y renombra géneros.
                        {puedeEliminar ? ' Solo se eliminan los que no tienen libros.' : ''}
                    </p>
                </div>
                <FormularioGenero
                    genero={null}
                    alGuardar={exito}
                    alNoExistir={noExiste}
                    disparador={
                        <Boton>
                            <Plus aria-hidden className="size-4" />
                            Agregar género
                        </Boton>
                    }
                />
            </div>

            {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

            {generos.isPending ? (
                <div role="status" className="flex flex-col gap-2">
                    <span className="sr-only">Cargando géneros</span>
                    <Esqueleto className="h-16 w-full" />
                    <Esqueleto className="h-16 w-full" />
                </div>
            ) : generos.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar los géneros. {mensajeError(generos.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void generos.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : lista.length === 0 ? (
                <EstadoVacio titulo="Aún no hay géneros">
                    Agrega el primero con el botón de arriba.
                </EstadoVacio>
            ) : (
                <>
                    <p>{pluralizar(lista.length, 'género', 'géneros')}</p>
                    <ul
                        ref={filas}
                        aria-label="Géneros del catálogo"
                        className="flex flex-col gap-2"
                    >
                        {lista.map((genero) => (
                            <li
                                key={genero.id}
                                tabIndex={-1}
                                className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground"
                            >
                                <div className="min-w-0 flex-1 basis-48">
                                    <p className="font-semibold wrap-anywhere">{genero.nombre}</p>
                                    {genero.libros_count > 0 ? (
                                        <Link
                                            href={`/?genero=${genero.id}`}
                                            // 44 px para el dedo; el margen negativo evita que la fila crezca.
                                            className="-my-2.5 inline-flex min-h-11 items-center text-sm"
                                        >
                                            {pluralizar(genero.libros_count, 'libro', 'libros')}{' '}
                                            <span className="sr-only">de {genero.nombre}</span>
                                        </Link>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            Sin libros todavía
                                        </p>
                                    )}
                                </div>
                                {acciones(genero)}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
