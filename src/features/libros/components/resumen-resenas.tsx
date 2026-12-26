import type { ResumenResenas as Resumen } from '@/shared/api/tipos';
import { palabraPlural, pluralizar } from '@/shared/lib/plural';
import { SeccionTarjeta } from '@/shared/ui/seccion-tarjeta';

const ESTRELLAS = [5, 4, 3, 2, 1] as const;
const formato = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});

/** Sin reseñas no se muestra: la tarjeta «Reseñas» ya lo dice. */
export function ResumenResenas({ resumen }: { resumen: Resumen }) {
    const { total, promedio, distribucion } = resumen;
    if (promedio === null) return null;

    return (
        <SeccionTarjeta id="valoracion" titulo="Valoración">
            <p>
                <strong className="text-3xl font-semibold">{formato.format(promedio)}</strong> de 5
                · {pluralizar(total, 'reseña', 'reseñas')}
            </p>
            <ul className="flex max-w-sm flex-col gap-1">
                {ESTRELLAS.map((estrellas) => (
                    <li key={estrellas} className="flex items-center gap-3 text-sm">
                        <span className="w-24 shrink-0">
                            {pluralizar(estrellas, 'estrella', 'estrellas')}
                        </span>
                        {/* La barra es decoración: el número ya está en texto. */}
                        <span aria-hidden className="h-2 flex-1 rounded-full bg-secondary">
                            <span
                                className="block h-full rounded-full bg-primary"
                                style={{
                                    width: `${(distribucion[estrellas] / total) * 100}%`,
                                }}
                            />
                        </span>
                        <span className="w-8 shrink-0 text-right">
                            {distribucion[estrellas]}
                            <span className="sr-only">
                                {' '}
                                {palabraPlural(distribucion[estrellas], 'reseña', 'reseñas')}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </SeccionTarjeta>
    );
}
