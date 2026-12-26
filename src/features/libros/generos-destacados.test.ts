import { describe, expect, it } from 'vitest';
import type { Genero, GeneroConLibros, Libro } from '@/shared/api/tipos';
import { generosDestacados, repartirSinRepetir } from './generos-destacados';

const cuento: GeneroConLibros = { id: 1, nombre: 'Cuento', libros_count: 2 };
const ensayo: GeneroConLibros = { id: 2, nombre: 'Ensayo', libros_count: 2 };
const novela: GeneroConLibros = { id: 3, nombre: 'Novela', libros_count: 2 };
const poesia: GeneroConLibros = { id: 4, nombre: 'Poesía', libros_count: 2 };
const todos = [cuento, ensayo, novela, poesia];
const libro = (...generos: Genero[]) => ({ generos }) as Libro;

describe('generosDestacados', () => {
    it('pone primero los que más se repiten entre los más leídos', () => {
        const populares = [libro(novela), libro(novela, poesia), libro(poesia, novela)];
        expect(generosDestacados(populares, todos, 2, 2)).toEqual([novela, poesia]);
    });

    it('sin libros más leídos usa los primeros de la lista', () => {
        expect(generosDestacados([], todos, 3, 2)).toEqual([cuento, ensayo, novela]);
    });

    it.each([0, 1])('un género con %i libros no le quita el lugar a otro', (libros_count) => {
        const nuevo: GeneroConLibros = { id: 5, nombre: 'Aventura', libros_count };
        expect(generosDestacados([libro(nuevo)], [nuevo, ...todos], 2, 2)).toEqual([
            cuento,
            ensayo,
        ]);
    });

    it('no modifica la lista recibida', () => {
        generosDestacados([libro(poesia)], todos, 1, 2);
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
