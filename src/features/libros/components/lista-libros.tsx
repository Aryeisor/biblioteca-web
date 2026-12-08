import type { Libro } from '@/shared/api/tipos';
import { pluralizar } from '@/shared/lib/plural';

export function ListaLibros({ libros }: { libros: Libro[] }) {
    return (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {libros.map((libro) => (
                <li
                    key={libro.id}
                    className="rounded-lg border border-black/10 p-4 dark:border-white/15"
                >
                    <h2 className="font-semibold">{libro.titulo}</h2>
                    <p>{libro.autor}</p>
                    {libro.isbn ? <p className="font-mono text-sm">ISBN {libro.isbn}</p> : null}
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
