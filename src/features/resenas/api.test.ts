import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';

const pedir = vi.fn();
vi.mock('@/shared/api/cliente', () => ({ pedir: (...args: unknown[]) => pedir(...args) }));

import { haTenidoElLibro, obtenerMiResena } from './api';

beforeEach(() => {
    pedir.mockReset();
});

describe('obtenerMiResena', () => {
    it('devuelve null si aún no reseñé (RESENA_NO_ENCONTRADA)', async () => {
        pedir.mockRejectedValue(new ErrorApi('x', { status: 404, code: 'RESENA_NO_ENCONTRADA' }));
        expect(await obtenerMiResena(1)).toBeNull();
    });

    it('un 404 sin code (el libro no existe) sigue siendo un error', async () => {
        pedir.mockRejectedValue(new ErrorApi('x', { status: 404 }));
        await expect(obtenerMiResena(1)).rejects.toBeInstanceOf(ErrorApi);
    });
});

describe('haTenidoElLibro', () => {
    it('pregunta siempre por el usuario y el libro', async () => {
        pedir.mockResolvedValue({ data: [{ id: 1 }] });
        expect(await haTenidoElLibro(7, 3)).toBe(true);
        expect(pedir).toHaveBeenCalledWith(expect.stringContaining('usuarioId=3'));
        expect(pedir).toHaveBeenCalledWith(expect.stringContaining('libroId=7'));
    });

    it('sin préstamos devuelve false', async () => {
        pedir.mockResolvedValue({ data: [] });
        expect(await haTenidoElLibro(7, 3)).toBe(false);
    });
});
