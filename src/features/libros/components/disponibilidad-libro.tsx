import { CircleCheck, CircleMinus } from 'lucide-react';
import { pluralizar } from '@/shared/lib/plural';
import { Pildora } from '@/shared/ui/pildora';

/** Estado de un libro según sus ejemplares disponibles (paleta-colores.md, sección 6). */
export function DisponibilidadLibro({ stock }: { stock: number }) {
    if (stock === 0) {
        return (
            <Pildora tono="neutral" icono={CircleMinus}>
                Agotado
            </Pildora>
        );
    }

    return (
        <Pildora tono="success" icono={CircleCheck}>
            {pluralizar(stock, 'ejemplar disponible', 'ejemplares disponibles')}
        </Pildora>
    );
}
