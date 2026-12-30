// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import type { Prestamo, Usuario } from '@/shared/api/tipos';
import * as api from '../api';
import { PrestamosDelLector } from './prestamos-del-lector';

vi.mock('../api');
vi.mock('@/shared/api/configuracion', () => ({ useConfiguracion: () => ({}) }));

const ANA = { id: 5, nombre: 'Ana' } as Usuario;
const prestamo = (id: number, libro: string) =>
    ({
        id,
        libro,
        libro_id: id,
        portada: null,
        fecha_prestamo: '2026-01-01T17:00:00.000Z',
        fecha_vencimiento: '2026-01-15T17:00:00.000Z',
        fecha_devolucion: null,
        vencido: false,
    }) as Prestamo;

let activos: Prestamo[];

beforeEach(() => {
    vi.resetAllMocks();
    activos = [prestamo(1, 'Rayuela'), prestamo(2, 'Ficciones')];
    vi.mocked(api.listarPrestamos).mockImplementation(async () => ({
        data: activos,
        paginacion: { limite: 100, siguienteCursor: null },
    }));
});

function dibujar() {
    render(
        <QueryClientProvider
            client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
        >
            <PrestamosDelLector usuario={ANA} alCambiarStock={async () => {}} />
        </QueryClientProvider>,
    );
}

describe('PrestamosDelLector: devolver', () => {
    it('se pueden recibir todos seguidos sin perder el foco', async () => {
        vi.mocked(api.devolverPrestamo).mockImplementation(async (id) => {
            activos = activos.filter((p) => p.id !== id);
            return prestamo(id, '');
        });
        dibujar();
        await userEvent.click(await screen.findByRole('button', { name: /^Devolver.*Rayuela/ }));
        expect(await screen.findByText('«Rayuela» devuelto.')).toBeVisible();
        await waitFor(() => expect(screen.queryByText('Rayuela')).not.toBeInTheDocument());
        expect(screen.getByText('Ficciones').closest('li')).toHaveFocus();

        await userEvent.tab();
        await userEvent.keyboard('{Enter}');
        expect(await screen.findByText('Ana no tiene préstamos activos')).toBeVisible();
        expect(screen.getByRole('heading', { name: 'Préstamos activos' })).toHaveFocus();
    });

    it('un 409 es un dato, no un error', async () => {
        vi.mocked(api.devolverPrestamo).mockRejectedValue(new ErrorApi('x', { status: 409 }));
        dibujar();
        await userEvent.click(await screen.findByRole('button', { name: /^Devolver.*Rayuela/ }));
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Este préstamo ya estaba devuelto.',
        );
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
