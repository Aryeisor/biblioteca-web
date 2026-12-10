'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useId, useMemo, useTransition } from 'react';
import { CampoBusqueda } from '@/shared/forms/campo-busqueda';
import { hrefAutores, leerFiltrosAutores } from '../filtros';

export function BarraAutores() {
    const router = useRouter();
    const parametros = useSearchParams();
    const filtros = useMemo(() => leerFiltrosAutores(parametros), [parametros]);
    const [pendiente, iniciarTransicion] = useTransition();
    const id = useId();

    const buscar = useCallback(
        (q: string) =>
            iniciarTransicion(() => {
                router.replace(hrefAutores(filtros, { q }), { scroll: false });
            }),
        [router, filtros],
    );

    return (
        <form
            role="search"
            aria-label="Buscar autores"
            aria-busy={pendiente}
            onSubmit={(evento) => evento.preventDefault()}
            className="mb-6 max-w-xl"
        >
            <CampoBusqueda
                id={`${id}-q`}
                etiqueta="Buscar"
                placeholder="Nombre del autor"
                valor={filtros.q}
                alBuscar={buscar}
            />
        </form>
    );
}
