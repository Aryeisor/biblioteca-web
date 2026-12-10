import Link from 'next/link';

/** ux-ui.md, sección 4: 403 al abrir una pantalla. */
export function SinAcceso() {
    return (
        <section className="py-12 text-center">
            <h2 className="mb-2 text-2xl font-semibold">No tienes acceso a esta página</h2>
            <p className="mb-4 text-muted-foreground">Tu rol no incluye esta función.</p>
            <Link href="/">Ir al inicio</Link>
        </section>
    );
}
