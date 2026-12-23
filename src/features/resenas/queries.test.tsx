// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { useModerarResena } from './queries';

let falla: ErrorApi | null = null;
const eliminarResena = vi.fn();
vi.mock('./api', () => ({
    eliminarResena: (id: number) => {
        eliminarResena(id);
        return falla ? Promise.reject(falla) : Promise.resolve();
    },
}));

function envoltorio({ children }: { children: ReactNode }) {
    const cliente = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}

beforeEach(() => {
    eliminarResena.mockReset();
    falla = null;
});

describe('useModerarResena', () => {
    it('borra la reseña', async () => {
        const { result } = renderHook(() => useModerarResena(), { wrapper: envoltorio });

        await result.current.mutateAsync(9);

        expect(eliminarResena).toHaveBeenCalledWith(9);
    });

    it('un 404 cuenta como éxito: ya estaba borrada', async () => {
        falla = new ErrorApi('no existe', { status: 404 });
        const { result } = renderHook(() => useModerarResena(), { wrapper: envoltorio });

        await expect(result.current.mutateAsync(9)).resolves.toBeUndefined();
    });

    it.each([403, 429, 500])('un %i sigue siendo error', async (status) => {
        falla = new ErrorApi('falló', { status });
        const { result } = renderHook(() => useModerarResena(), { wrapper: envoltorio });

        await expect(result.current.mutateAsync(9)).rejects.toMatchObject({ status });
    });
});
