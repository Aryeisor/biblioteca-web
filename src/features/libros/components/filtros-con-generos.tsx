import { connection } from 'next/server';
import { listarGeneros } from '../api.servidor';
import { BarraFiltrosCatalogo } from './barra-filtros-catalogo';

/**
 * `connection()` evita que Next pida los géneros al compilar: el CI no tiene API y la página
 * quedaría guardada con la lista vacía. Si los géneros fallan, el catálogo sigue sin ese filtro.
 * Los géneros sin libros no se ofrecen: llevarían a una página vacía.
 */
export async function FiltrosConGeneros() {
    await connection();
    const generos = await listarGeneros().catch(() => []);
    return <BarraFiltrosCatalogo generos={generos.filter((g) => g.libros_count > 0)} />;
}
