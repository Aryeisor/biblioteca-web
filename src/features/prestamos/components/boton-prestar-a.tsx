'use client';

import { useState } from 'react';
import { useConfiguracion } from '@/shared/api/configuracion';
import { ErrorApi, mensajeError } from '@/shared/api/errores';
import type { Libro, Usuario } from '@/shared/api/tipos';
import { formatearFecha } from '@/shared/lib/fechas';
import type { TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { usePrestarA } from '../queries';

interface Props {
    usuario: Usuario;
    libro: Libro;
    alCambiarStock: () => Promise<void>;
    /** Avisa a la pantalla el resultado (éxito o error) para mostrarlo en un solo lugar. */
    alTerminar: (resultado: { tipo: TipoAviso; texto: string }) => void;
}

/** "Prestar a Lorena": crea el préstamo a nombre de la persona atendida. */
export function BotonPrestarA({ usuario, libro, alCambiarStock, alTerminar }: Props) {
    const prestar = usePrestarA();
    const configuracion = useConfiguracion();
    const [enCurso, setEnCurso] = useState(false);

    async function alPrestar() {
        setEnCurso(true);
        try {
            const prestamo = await prestar.mutateAsync({
                libroId: libro.id,
                usuarioId: usuario.id,
            });
            alTerminar({
                tipo: 'exito',
                texto: `«${libro.titulo}» prestado a ${usuario.nombre}. Vence el ${formatearFecha(prestamo.fecha_vencimiento)}.`,
            });
        } catch (error) {
            // Textos del personal (ux-ui.md, sección 8): la API dice "Ya tienes…" aunque preste el personal.
            let texto = mensajeError(error);
            let tipo: TipoAviso = 'error';
            if (error instanceof ErrorApi && error.status === 409) {
                const maximo = configuracion.data?.prestamos_max_activos;
                if (error.code === 'PRESTAMO_DUPLICADO')
                    texto = `${usuario.nombre} ya tiene este libro prestado.`;
                else if (error.code === 'LIMITE_PRESTAMOS') {
                    tipo = 'advertencia';
                    texto = maximo
                        ? `${usuario.nombre} ya tiene ${maximo} préstamos activos. Debe devolver uno antes.`
                        : `${usuario.nombre} llegó al máximo de préstamos activos.`;
                } else texto = `Ya no quedan ejemplares de «${libro.titulo}».`;
            }
            alTerminar({ tipo, texto });
        } finally {
            setEnCurso(false);
            await alCambiarStock();
        }
    }

    return (
        <Boton cargando={enCurso} onClick={() => void alPrestar()}>
            {enCurso ? 'Prestando…' : 'Prestar'}
            <span className="sr-only">
                {' '}
                «{libro.titulo}» a {usuario.nombre}
            </span>
        </Boton>
    );
}
