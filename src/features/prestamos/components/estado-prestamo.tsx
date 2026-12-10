import { CircleAlert, CircleCheckBig, Clock } from 'lucide-react';
import type { Prestamo } from '@/shared/api/tipos';
import { formatearFecha } from '@/shared/lib/fechas';
import { Pildora } from '@/shared/ui/pildora';

/**
 * Estado de un préstamo (paleta-colores.md, sección 6). `vencido` lo calcula la API:
 * la interfaz nunca compara fechas.
 */
export function EstadoPrestamo({ prestamo }: { prestamo: Prestamo }) {
    if (prestamo.fecha_devolucion) {
        return (
            <div className="flex flex-col items-start gap-1">
                <Pildora tono="neutral" icono={CircleCheckBig}>
                    Devuelto
                </Pildora>
                <span className="text-sm text-muted-foreground">
                    El {formatearFecha(prestamo.fecha_devolucion)}
                </span>
            </div>
        );
    }
    if (prestamo.vencido) {
        return (
            <div className="flex flex-col items-start gap-1">
                <Pildora tono="danger" icono={CircleAlert}>
                    Vencido
                </Pildora>
                <span className="text-sm text-muted-foreground">
                    Venció el {formatearFecha(prestamo.fecha_vencimiento)}
                </span>
            </div>
        );
    }
    return (
        <div className="flex flex-col items-start gap-1">
            <Pildora tono="info" icono={Clock}>
                En préstamo
            </Pildora>
            <span className="text-sm text-muted-foreground">
                Vence el {formatearFecha(prestamo.fecha_vencimiento)}
            </span>
        </div>
    );
}
