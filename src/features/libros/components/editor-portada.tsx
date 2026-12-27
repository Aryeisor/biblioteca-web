'use client';

import { useRef, useState, type FormEvent } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { EnvolturaCampo } from '@/shared/forms/envoltura-campo';
import { estilosControl } from '@/shared/forms/estilos';
import { cn } from '@/shared/lib/cn';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoConfirmacion } from '@/shared/ui/dialogo-confirmacion';
import { PortadaLibro } from '@/shared/ui/portada-libro';
import {
    AYUDA_PORTADA,
    esquemaArchivoPortada,
    revisarMedidasPortada,
    TIPOS_PORTADA,
} from '../schemas';
import { VistaPreviaPortada } from './vista-previa-portada';

interface Props {
    libro: Pick<Libro, 'id' | 'titulo' | 'portada'>;
    /** Con archivo, pone o cambia la portada; con null, la quita. */
    cambiar: (archivo: File | null) => Promise<void>;
    alTerminar: (texto: string) => Promise<void>;
}

/** Elegir, ver y guardar la portada, o quitarla. Lo usan el diálogo de portada y el alta de libro. */
export function EditorPortada({ libro, cambiar, alTerminar }: Props) {
    const [archivo, setArchivo] = useState<File | null>(null);
    // La imagen se abre en segundo plano: hasta entonces no se sabe si sirve.
    const [revisada, setRevisada] = useState(false);
    // Dos errores distintos: la imagen no sirve (va en el campo) o no se pudo subir (aviso aparte).
    const [error, setError] = useState<string | null>(null);
    const [errorSubida, setErrorSubida] = useState<string | null>(null);
    const [subiendo, setSubiendo] = useState(false);
    const campo = useRef<HTMLInputElement>(null);

    function elegir(elegido: File | undefined) {
        setRevisada(false);
        setErrorSubida(null);
        // Abrir el selector y cancelar vacía el campo: se vuelve al principio.
        const revision = elegido ? esquemaArchivoPortada.safeParse(elegido) : null;
        setArchivo(revision?.data ?? null);
        setError(revision?.error?.issues[0]?.message ?? null);
    }

    function rechazar(motivo: string) {
        setArchivo(null);
        setError(motivo);
    }

    async function alEnviar(evento: FormEvent) {
        evento.preventDefault();
        if (!archivo) {
            setError((actual) => actual ?? 'Elige una imagen.');
            campo.current?.focus();
            return;
        }
        setErrorSubida(null);
        setSubiendo(true);
        try {
            await cambiar(archivo);
            await alTerminar(`Portada de «${libro.titulo}» guardada.`);
        } catch (e) {
            // Se conserva la imagen elegida: tras un corte de red basta con volver a pulsar.
            setErrorSubida(mensajeError(e));
        } finally {
            setSubiendo(false);
        }
    }

    return (
        <form noValidate onSubmit={alEnviar} className="flex flex-col gap-5">
            {errorSubida ? <Aviso tipo="error">{errorSubida}</Aviso> : null}
            <div className="flex flex-col gap-4 sm:flex-row">
                {archivo ? (
                    <VistaPreviaPortada
                        archivo={archivo}
                        alAbrir={(ancho, alto) => {
                            const motivo = revisarMedidasPortada(ancho, alto);
                            if (motivo) rechazar(motivo);
                            else setRevisada(true);
                        }}
                        alFallar={() => rechazar('No pudimos abrir el archivo. Elige otra imagen.')}
                    />
                ) : (
                    <PortadaLibro
                        id={libro.id}
                        titulo={libro.titulo}
                        portada={libro.portada}
                        grande
                        className="w-40 text-6xl"
                    />
                )}
                <div className="min-w-0 flex-1">
                    <EnvolturaCampo
                        etiqueta={libro.portada ? 'Cambiar la imagen' : 'Imagen'}
                        ayuda={AYUDA_PORTADA}
                        error={error ?? undefined}
                    >
                        {(aria) => (
                            <input
                                {...aria}
                                ref={campo}
                                type="file"
                                accept={TIPOS_PORTADA.join(',')}
                                disabled={subiendo}
                                onClick={(e) => {
                                    // Tras un error se suele corregir la imagen y elegirla otra vez con el
                                    // mismo nombre: si el campo aún la tiene, el navegador no avisa.
                                    if (error || errorSubida) e.currentTarget.value = '';
                                }}
                                onChange={(e) => elegir(e.target.files?.[0])}
                                className={cn(
                                    estilosControl,
                                    'file:mr-3 file:rounded-sm file:border file:border-solid file:border-border-strong file:px-3 file:py-1 file:font-medium',
                                )}
                            />
                        )}
                    </EnvolturaCampo>
                </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
                {libro.portada && !archivo ? (
                    <DialogoConfirmacion
                        disparador={
                            <Boton variante="fantasma" className="text-destructive">
                                Quitar portada
                            </Boton>
                        }
                        titulo={`Quitar la portada de «${libro.titulo}»`}
                        descripcion="La imagen se borra. Para recuperarla tendrás que subirla otra vez."
                        textoConfirmar="Quitar portada"
                        textoConfirmando="Quitando…"
                        alConfirmar={async () => {
                            await cambiar(null);
                            await alTerminar(`«${libro.titulo}» quedó sin portada.`);
                        }}
                    />
                ) : null}
                <Boton type="submit" cargando={subiendo} disabled={archivo !== null && !revisada}>
                    {subiendo ? 'Subiendo…' : 'Guardar portada'}
                </Boton>
            </div>
        </form>
    );
}
