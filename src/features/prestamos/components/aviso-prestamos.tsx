'use client';

import Link from 'next/link';
import { mensajeError } from '@/shared/api/errores';
import type { Prestamo } from '@/shared/api/tipos';
import { useUsuarioActual } from '@/shared/auth/requiere-sesion';
import { formatearFecha } from '@/shared/lib/fechas';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { usePrestamosActivos } from '../queries';

/**
 * Franja del inicio: qué tengo prestado y cuándo vence. Sin sesión o sin préstamos no ocupa lugar.
 * Mientras carga tampoco: un esqueleto anunciaría algo que quizá no existe.
 */
export function AvisoPrestamos() {
    const usuario = useUsuarioActual();
    const activos = usePrestamosActivos(usuario?.id ?? null);

    if (!usuario) return null;
    // Solo si falló la primera lectura. Callarlo parecería que no debes nada.
    if (activos.isLoadingError) {
        return (
            <div className="flex flex-col items-start gap-3">
                <Aviso tipo="error">
                    No pudimos cargar tus préstamos. {mensajeError(activos.error)}
                </Aviso>
                <Boton variante="secundario" onClick={() => void activos.refetch()}>
                    Reintentar
                </Boton>
            </div>
        );
    }

    const prestamos = activos.data?.data ?? [];
    // `vencido` lo decide la API. Si hay alguno, solo se habla de ellos: es lo urgente.
    const vencidos = prestamos.filter((p) => p.vencido);
    const primero = elQueVenceAntes(vencidos.length > 0 ? vencidos : prestamos);
    if (!primero) return null;

    const fecha = formatearFecha(primero.fecha_vencimiento);
    const titulo = <span className="font-semibold wrap-anywhere">«{primero.libro}»</span>;

    if (vencidos.length > 0) {
        return (
            <Aviso tipo="advertencia">
                Tienes {pluralizar(vencidos.length, 'préstamo vencido', 'préstamos vencidos')}
                {vencidos.length === 1 ? (
                    <>: {titulo}. Devuélvelo en la biblioteca. </>
                ) : (
                    <>
                        . El más antiguo venció el {fecha}: {titulo}. Devuélvelos en la
                        biblioteca.{' '}
                    </>
                )}
                <EnlaceMisPrestamos href="/mis-prestamos?estado=vencidos" />
            </Aviso>
        );
    }

    return (
        <Aviso tipo="info">
            Tienes {pluralizar(prestamos.length, 'préstamo', 'préstamos')}.{' '}
            {prestamos.length === 1 ? 'Vence' : 'El próximo vence'} el {fecha}: {titulo}.{' '}
            <EnlaceMisPrestamos href="/mis-prestamos" />
        </Aviso>
    );
}

/** La API los manda por fecha de préstamo. Las fechas ISO en UTC se ordenan como texto. */
function elQueVenceAntes(prestamos: Prestamo[]): Prestamo | undefined {
    return prestamos.toSorted((a, b) => (a.fecha_vencimiento < b.fecha_vencimiento ? -1 : 1))[0];
}

function EnlaceMisPrestamos({ href }: { href: string }) {
    return (
        <Link href={href} className="font-semibold whitespace-nowrap text-inherit underline">
            Ver mis préstamos
        </Link>
    );
}
