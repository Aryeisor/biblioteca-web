'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Libro, LibroDetalle } from '@/shared/api/tipos';
import { CampoTexto } from '@/shared/forms/campo-texto';
import { aplicarErroresApi } from '@/shared/forms/errores-api';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { DialogoFormulario } from '@/shared/ui/dialogo-formulario';
import { useActualizarStock, useLibroParaEditar } from '../queries';
import { esquemaStock, type DatosStock } from '../schemas';
import { CargaLibro } from './carga-libro';

/**
 * "Actualizar ejemplares" (PATCH): solo el total, sin tocar el resto del libro (ux-ui.md, 6). Al
 * abrir pide el número actual: el de la lista puede ser viejo, y guardar un total sobre él borraría
 * los préstamos hechos desde entonces.
 * shortcut: un préstamo hecho con el diálogo abierto todavía se pisa; para evitarlo, la API tendría
 * que recibir también el número que se vio y rechazar el cambio si ya es otro.
 */
export function DialogoStock({
    libro,
    alGuardar,
}: {
    libro: Libro;
    alGuardar: (texto: string) => Promise<void>;
}) {
    const [abierto, setAbierto] = useState(false);
    const actual = useLibroParaEditar(abierto ? libro.id : null);
    const actualizar = useActualizarStock();

    return (
        <DialogoFormulario
            abierto={abierto}
            alCambiarAbierto={setAbierto}
            disparador={
                <Boton variante="secundario">
                    Ejemplares<span className="sr-only"> de «{libro.titulo}»</span>
                </Boton>
            }
            titulo={`Ejemplares de «${libro.titulo}»`}
            descripcion="Escribe el total de ejemplares disponibles ahora, no cuántos agregar."
            bloqueado={actualizar.isPending}
        >
            <CargaLibro consulta={actual}>
                {({ stock: inicial }) => (
                    <CampoStock
                        inicial={inicial}
                        guardar={(stock) => actualizar.mutateAsync({ id: libro.id, stock })}
                        alTerminar={async (stock) => {
                            setAbierto(false);
                            await alGuardar(
                                `«${libro.titulo}» ahora tiene ${stock} ${stock === 1 ? 'ejemplar disponible' : 'ejemplares disponibles'}.`,
                            );
                        }}
                    />
                )}
            </CargaLibro>
        </DialogoFormulario>
    );
}

function CampoStock({
    inicial,
    guardar,
    alTerminar,
}: {
    inicial: number;
    guardar: (stock: number) => Promise<LibroDetalle>;
    alTerminar: (stock: number) => Promise<void>;
}) {
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<DatosStock>({
        resolver: zodResolver(esquemaStock),
        mode: 'onTouched',
        defaultValues: { stock: inicial },
    });

    async function alEnviar({ stock }: DatosStock) {
        setErrorGeneral(null);
        try {
            await guardar(stock);
            await alTerminar(stock);
        } catch (error) {
            const general = aplicarErroresApi(error, setError, ['stock']);
            if (error instanceof ErrorApi && error.code === 'VALIDACION_FALLIDA') {
                setErrorGeneral(general);
                return;
            }
            setErrorGeneral(mensajeError(error));
        }
    }

    return (
        <form noValidate onSubmit={handleSubmit(alEnviar)} className="flex flex-col gap-5">
            {errorGeneral ? <Aviso tipo="error">{errorGeneral}</Aviso> : null}
            <CampoTexto
                etiqueta="Ejemplares disponibles"
                type="number"
                inputMode="numeric"
                min={0}
                error={errors.stock?.message}
                {...register('stock', { valueAsNumber: true })}
            />
            <Boton type="submit" className="self-end" cargando={isSubmitting}>
                {isSubmitting ? 'Guardando…' : 'Actualizar ejemplares'}
            </Boton>
        </form>
    );
}
