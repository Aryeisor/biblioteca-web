import type { ReactNode } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { LibroDetalle } from '@/shared/api/tipos';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import type { useLibroParaEditar } from '../queries';

interface Props {
    consulta: ReturnType<typeof useLibroParaEditar>;
    /** Se monta cuando el libro ya llegó: sus `defaultValues` nacen completos. */
    children: (libro: LibroDetalle) => ReactNode;
}

/** Espera el libro antes de mostrar un formulario que lo cambia. Si no carga, no hay qué guardar. */
export function CargaLibro({ consulta, children }: Props) {
    if (consulta.data) return children(consulta.data);
    if (consulta.isError) {
        return (
            <div className="flex flex-col items-start gap-3">
                <Aviso tipo="error">
                    No pudimos cargar el libro. {mensajeError(consulta.error)}
                </Aviso>
                <Boton variante="secundario" onClick={() => void consulta.refetch()}>
                    Reintentar
                </Boton>
            </div>
        );
    }
    return (
        <p role="status" className="text-muted-foreground">
            Cargando el libro…
        </p>
    );
}
