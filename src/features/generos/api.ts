import { pedir } from '@/shared/api/cliente';
import type { Genero, GeneroConLibros } from '@/shared/api/tipos';

/** Todos los géneros con su número de libros. La API no los pagina: son pocos. */
export function listarGenerosGestion(): Promise<{ data: GeneroConLibros[] }> {
    return pedir<{ data: GeneroConLibros[] }>('/generos');
}
export function crearGenero(nombre: string): Promise<Genero> {
    return pedir<Genero>('/generos', { method: 'POST', body: JSON.stringify({ nombre }) });
}
export function actualizarGenero(id: number, nombre: string): Promise<Genero> {
    return pedir<Genero>(`/generos/${id}`, { method: 'PUT', body: JSON.stringify({ nombre }) });
}
export function eliminarGenero(id: number): Promise<void> {
    return pedir<void>(`/generos/${id}`, { method: 'DELETE' });
}
