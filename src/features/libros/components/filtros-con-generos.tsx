import { connection } from 'next/server';
import { listarGeneros } from '../api.servidor';
import { BarraFiltrosCatalogo } from './barra-filtros-catalogo';

/**
 * `connection()` evita que Next pida los géneros al compilar: el CI no tiene API y la página
 * quedaría guardada con la lista vacía. Si los géneros fallan, el catálogo sigue sin ese filtro.
 */
export async function FiltrosConGeneros() {
    await connection();
    const generos = await listarGeneros().catch(() => []);
    return <BarraFiltrosCatalogo generos={generos} />;
}
