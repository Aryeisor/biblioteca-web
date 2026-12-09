/** Primer elemento enfocable de la página: permite saltarse el encabezado con el teclado. */
export function SaltarAlContenido() {
    return (
        <a
            href="#contenido"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-card-foreground"
        >
            Saltar al contenido
        </a>
    );
}
