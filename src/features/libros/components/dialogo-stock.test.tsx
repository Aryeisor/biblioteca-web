// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import type { Libro, LibroDetalle } from '@/shared/api/tipos';
import * as api from '../api';
import { DialogoStock } from './dialogo-stock';

vi.mock('../api');

/** La fila de la lista, leída hace rato. */
const EN_LISTA: Libro = {
    id: 3,
    titulo: 'Rayuela',
    isbn: null,
    stock: 3,
    autor_id: 1,
    autor: 'Julio Cortázar',
    generos: [],
    portada: null,
};
/** El mismo libro ahora: alguien pidió un ejemplar. */
const ACTUAL: LibroDetalle = {
    ...EN_LISTA,
    stock: 2,
    descripcion: null,
    resenas_resumen: {
        total: 0,
        promedio: null,
        distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    },
};

beforeEach(() => {
    vi.resetAllMocks();
});

async function abrir() {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    // Sin reintentos: un error simulado debe verse al instante.
    const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
        <QueryClientProvider client={cliente}>
            <DialogoStock libro={EN_LISTA} alGuardar={alGuardar} />
        </QueryClientProvider>,
    );
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole('button', { name: /^Ejemplares/ }));
    return { usuario, alGuardar };
}

describe('DialogoStock', () => {
    it('parte del número actual, no del que había en la lista, y guarda el que se escribe', async () => {
        vi.mocked(api.obtenerLibroCliente).mockResolvedValue(ACTUAL);
        vi.mocked(api.actualizarStock).mockResolvedValue({ ...ACTUAL, stock: 5 });
        const { usuario, alGuardar } = await abrir();

        const campo = await screen.findByLabelText('Ejemplares disponibles');
        expect(campo).toHaveValue(2);
        await usuario.clear(campo);
        await usuario.type(campo, '5');
        await usuario.click(screen.getByRole('button', { name: 'Actualizar ejemplares' }));

        await waitFor(() =>
            expect(alGuardar).toHaveBeenCalledWith(
                '«Rayuela» ahora tiene 5 ejemplares disponibles.',
            ),
        );
        expect(api.actualizarStock).toHaveBeenCalledWith(3, 5);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('vuelve a pedir el número cada vez que se abre', async () => {
        vi.mocked(api.obtenerLibroCliente)
            .mockResolvedValueOnce(ACTUAL)
            .mockResolvedValueOnce({ ...ACTUAL, stock: 1 });
        const { usuario } = await abrir();
        expect(await screen.findByLabelText('Ejemplares disponibles')).toHaveValue(2);

        await usuario.click(screen.getByRole('button', { name: 'Cerrar' }));
        await usuario.click(screen.getByRole('button', { name: /^Ejemplares/ }));

        expect(await screen.findByLabelText('Ejemplares disponibles')).toHaveValue(1);
    });

    it('si no puede leer el número, ofrece reintentar y no deja guardar', async () => {
        vi.mocked(api.obtenerLibroCliente)
            .mockRejectedValueOnce(new ErrorApi('Sin conexión', { status: 0 }))
            .mockResolvedValueOnce(ACTUAL);
        const { usuario } = await abrir();

        const reintentar = await screen.findByRole('button', { name: 'Reintentar' });
        expect(
            screen.queryByRole('button', { name: 'Actualizar ejemplares' }),
        ).not.toBeInTheDocument();
        await usuario.click(reintentar);
        expect(await screen.findByLabelText('Ejemplares disponibles')).toHaveValue(2);
    });

    it('rechaza un número que la API no puede guardar, como un ISBN escaneado por error', async () => {
        vi.mocked(api.obtenerLibroCliente).mockResolvedValue(ACTUAL);
        const { usuario } = await abrir();

        const campo = await screen.findByLabelText('Ejemplares disponibles');
        await usuario.clear(campo);
        await usuario.type(campo, '9780307474728');
        await usuario.click(screen.getByRole('button', { name: 'Actualizar ejemplares' }));

        await waitFor(() =>
            expect(campo).toHaveAccessibleDescription('Ese número es demasiado grande.'),
        );
        expect(api.actualizarStock).not.toHaveBeenCalled();
    });
});
