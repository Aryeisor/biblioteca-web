import { describe, expect, it } from 'vitest';
import type { Genero, Libro } from '@/shared/api/tipos';
import { generosDestacados, repartirSinRepetir } from './generos-destacados';

const cuento: Genero = { id: 1, nombre: 'Cuento' };
const ensayo: Genero = { id: 2, nombre: 'Ensayo' };
const novela: Genero = { id: 3, nombre: 'Novela' };
const poesia: Genero = { id: 4, nombre: 'Poesía' };
const todos = [cuento, ensayo, novela, poesia];
const libro = (...generos: Genero[]) => ({ generos }) as Libro;

describe('generosDestacados', () => {
    it('pone primero los que más se repiten entre los más leídos', () => {
        const populares = [libro(novela), libro(novela, poesia), libro(poesia, novela)];
        expect(generosDestacados(populares, todos, 2)).toEqual([novela, poesia]);
    });

    it('sin libros más leídos usa los primeros de la lista', () => {
        expect(generosDestacados([], todos, 3)).toEqual([cuento, ensayo, novela]);
    });

    it('no modifica la lista recibida', () => {
        generosDestacados([libro(poesia)], todos, 1);
        expect(todos[0]).toBe(cuento);
    });
});

describe('repartirSinRepetir', () => {
    const conIds = (...ids: number[]) => ids.map((id) => ({ id }) as Libro);
    const ids = (grupos: Libro[][]) => grupos.map((libros) => libros.map((l) => l.id));

    it('no repite libros entre grupos ni los que ya se mostraron', () => {
        const grupos = [conIds(1, 2, 3, 4, 5), conIds(1, 3, 4, 6, 7, 8, 9)];
        expect(ids(repartirSinRepetir(grupos, conIds(1), 3))).toEqual([
            [2, 3, 4],
            [6, 7, 8],
        ]);
    });

    it('un libro que no cupo en un grupo puede salir en el siguiente', () => {
        expect(ids(repartirSinRepetir([conIds(1, 2), conIds(2, 3)], [], 1))).toEqual([[1], [2]]);
    });

    it('si no quedan libros nuevos el grupo queda vacío', () => {
        expect(ids(repartirSinRepetir([conIds(1, 2)], conIds(1, 2), 3))).toEqual([[]]);
    });
});
