import Link from 'next/link';

export default function LibroNoEncontrado() {
    return (
        <section className="py-12 text-center">
            <h1 className="mb-2 text-2xl font-semibold">No encontramos este libro</h1>
            <p className="mb-4 text-muted-foreground">Puede que ya no esté en el catálogo.</p>
            <Link href="/">Volver al catálogo</Link>
        </section>
    );
}
