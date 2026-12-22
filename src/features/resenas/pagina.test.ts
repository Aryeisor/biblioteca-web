import { describe, expect, it } from 'vitest';
import { paginaDeResenas } from './pagina';

describe('paginaDeResenas', () => {
    it('acepta un entero positivo', () => {
        expect(paginaDeResenas('3')).toBe(3);
        expect(paginaDeResenas('10000')).toBe(10_000);
    });

    it.each([undefined, '', '0', '-1', '2.5', 'abc', ['2', '3'], '10001', '1000000'])(
        '%j es la página 1',
        (valor) => {
            expect(paginaDeResenas(valor)).toBe(1);
        },
    );
});
