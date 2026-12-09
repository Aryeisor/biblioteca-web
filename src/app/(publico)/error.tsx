'use client';

import { useEffect } from 'react';

// Un error de un Server Component llega aquí sin su clase ni su mensaje (Next los oculta en
// producción), por eso el texto es genérico. Cuando haga falta el `requestId`, el componente del
// servidor captura el ErrorApi y pinta su propio estado de error.
export default function ErrorPublico({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <section role="alert">
            <h1 className="mb-2 text-2xl font-semibold">No pudimos cargar los libros</h1>
            <p className="mb-4">Inténtalo de nuevo en un momento.</p>
            <button
                type="button"
                onClick={() => retry()}
                className="min-h-11 rounded-md border border-border-strong px-4 py-2 text-foreground hover:bg-muted"
            >
                Reintentar
            </button>
        </section>
    );
}
