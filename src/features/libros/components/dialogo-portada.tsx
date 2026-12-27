'use client';

import { useState } from 'react';
import type { Libro } from '@/shared/api/tipos';
import { Boton } from '@/shared/ui/boton';
import { DialogoFormulario } from '@/shared/ui/dialogo-formulario';
import { useCambiarPortada } from '../queries';
import { EditorPortada } from './editor-portada';

/** La portada tiene su propia ruta en la API, como el stock: por eso no va con los datos del libro. */
export function DialogoPortada({
    libro,
    alGuardar,
}: {
    libro: Libro;
    alGuardar: (texto: string) => Promise<void>;
}) {
    const [abierto, setAbierto] = useState(false);
    const portada = useCambiarPortada();

    return (
        <DialogoFormulario
            abierto={abierto}
            alCambiarAbierto={setAbierto}
            disparador={
                <Boton variante="secundario">
                    Portada<span className="sr-only"> de «{libro.titulo}»</span>
                </Boton>
            }
            titulo={`Portada de «${libro.titulo}»`}
            bloqueado={portada.isPending}
        >
            <EditorPortada
                libro={libro}
                cambiar={(archivo) => portada.mutateAsync({ id: libro.id, archivo })}
                alTerminar={async (texto) => {
                    setAbierto(false);
                    await alGuardar(texto);
                }}
            />
        </DialogoFormulario>
    );
}
