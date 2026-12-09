import { Esqueleto } from '@/shared/ui/esqueleto';
import { REJILLA_LIBROS } from './lista-libros';

/** Estado de carga del catálogo, con la misma forma que las tarjetas. Aparece tras 200 ms. */
export function EsqueletoListaLibros() {
    return (
        <div role="status" className="animate-[aparecer_150ms_ease-out_200ms_forwards] opacity-0">
            <span className="sr-only">Cargando libros</span>
            <Esqueleto className="mb-4 h-6 w-24" />
            <ul aria-hidden className={REJILLA_LIBROS}>
                {Array.from({ length: 6 }, (_, i) => (
                    <li
                        key={i}
                        className="flex gap-4 rounded-lg border border-border bg-card p-4 sm:p-5"
                    >
                        <Esqueleto className="aspect-[3/4] w-20 shrink-0 sm:w-24" />
                        <div className="flex flex-1 flex-col gap-2 pt-1">
                            <Esqueleto className="h-6 w-4/5" />
                            <Esqueleto className="h-4 w-3/5" />
                            <Esqueleto className="h-4 w-2/5" />
                            <Esqueleto className="mt-auto h-6 w-32 rounded-full" />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
