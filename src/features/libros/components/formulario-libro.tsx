'use client';

import { useState, type ReactNode } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Libro, LibroDetalle, LibroEntrada } from '@/shared/api/tipos';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoFormulario } from '@/shared/ui/dialogo-formulario';
import { useCambiarPortada, useGuardarLibro, useLibroParaEditar } from '../queries';
import { CamposLibro } from './campos-libro';
import { EditorPortada } from './editor-portada';

interface Props {
    /** null = crear; un libro = editar. */
    libro: Libro | null;
    disparador: ReactNode;
    alGuardar: (texto: string) => Promise<void>;
}

/**
 * Crear y editar libro. Al editar se pide primero el libro completo (la lista no trae la
 * descripción: partir de la fila la borraría al guardar) y solo entonces se monta el formulario.
 * Al crear hay un segundo paso opcional, la portada: hasta que el libro existe no hay dónde subirla.
 */
export function FormularioLibro({ libro, disparador, alGuardar }: Props) {
    const [abierto, setAbierto] = useState(false);
    const detalle = useLibroParaEditar(abierto && libro ? libro.id : null);
    const guardar = useGuardarLibro();
    const portada = useCambiarPortada();
    // El libro recién creado. Mientras está, el diálogo muestra el paso de la portada.
    const [creado, setCreado] = useState<LibroDetalle | null>(null);

    const enviar = (datos: LibroEntrada) => guardar.mutateAsync({ id: libro?.id ?? null, datos });

    return (
        <DialogoFormulario
            abierto={abierto}
            alCambiarAbierto={(siguiente) => {
                setAbierto(siguiente);
                if (siguiente) setCreado(null);
            }}
            disparador={disparador}
            titulo={
                creado
                    ? `Portada de «${creado.titulo}»`
                    : libro
                      ? `Editar «${libro.titulo}»`
                      : 'Agregar libro'
            }
            bloqueado={guardar.isPending || portada.isPending}
        >
            {creado ? (
                <>
                    <Aviso tipo="exito">
                        El libro ya está en el catálogo. Ponle portada ahora o cierra y hazlo
                        después.
                    </Aviso>
                    <EditorPortada
                        libro={creado}
                        cambiar={(archivo) => portada.mutateAsync({ id: creado.id, archivo })}
                        alTerminar={async (texto) => {
                            setAbierto(false);
                            await alGuardar(texto);
                        }}
                    />
                </>
            ) : libro === null || detalle.data ? (
                <CamposLibro
                    libro={detalle.data ?? null}
                    guardar={enviar}
                    alTerminar={async (resultado) => {
                        if (libro) setAbierto(false);
                        else setCreado(resultado);
                        await alGuardar(
                            libro
                                ? `«${resultado.titulo}» actualizado.`
                                : `«${resultado.titulo}» agregado al catálogo.`,
                        );
                    }}
                />
            ) : detalle.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar el libro. {mensajeError(detalle.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void detalle.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : (
                <p role="status" className="text-muted-foreground">
                    Cargando el libro…
                </p>
            )}
        </DialogoFormulario>
    );
}
