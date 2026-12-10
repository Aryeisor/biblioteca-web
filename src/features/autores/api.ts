import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type { Autor, PaginaAutores } from '@/shared/api/tipos';

export function listarAutoresCliente(q: string, pagina: number): Promise<PaginaAutores> {
    return pedir<PaginaAutores>(`/autores${query({ q, pagina, limite: 20 })}`);
}
export function crearAutor(nombre: string): Promise<Autor> {
    return pedir<Autor>('/autores', { method: 'POST', body: JSON.stringify({ nombre }) });
}
export function actualizarAutor(id: number, nombre: string): Promise<Autor> {
    return pedir<Autor>(`/autores/${id}`, { method: 'PUT', body: JSON.stringify({ nombre }) });
}
export function eliminarAutor(id: number): Promise<void> {
    return pedir<void>(`/autores/${id}`, { method: 'DELETE' });
}
