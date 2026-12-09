import type { Libro } from '@/shared/api/tipos';
import { pluralizar } from '@/shared/lib/plural';

export function ListaLibros({ libros }: { libros: Libro[] }) {
    return (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {libros.map((libro) => (
                <li
                    key={libro.id}
                    className="rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-6"
                >
                    <h2 className="text-xl font-semibold">{libro.titulo}</h2>
                    <p className="text-muted-foreground">{libro.autor}</p>
                    {libro.isbn ? (
                        <p className="font-mono text-sm text-muted-foreground">ISBN {libro.isbn}</p>
                    ) : null}
                    <p>
                        {libro.stock > 0
                            ? pluralizar(
                                  libro.stock,
                                  'ejemplar disponible',
                                  'ejemplares disponibles',
                              )
                            : 'Agotado'}
                    </p>
                </li>
            ))}
        </ul>
    );
}
