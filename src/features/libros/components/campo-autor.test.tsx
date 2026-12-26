// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import * as api from '../api';
import { CampoAutor } from './campo-autor';

vi.mock('../api');

const CORTAZAR = { id: 1, nombre: 'Julio Cortázar' };
const autor = (id: number, nombre: string, libros_count = 1) => ({
    id,
    nombre,
    libros_count,
    created_at: '2026-01-01T00:00:00.000Z',
});

function responder(data: ReturnType<typeof autor>[], total = data.length) {
    vi.mocked(api.listarAutoresParaSelector).mockResolvedValue({
        data,
        paginacion: { pagina: 1, limite: 20, total, totalPaginas: 1 },
    });
}

beforeEach(() => {
    vi.resetAllMocks();
});

function dibujar(inicial: typeof CORTAZAR | null = null) {
    const alCambiar = vi.fn();
    render(
        <QueryClientProvider
            client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
        >
            <CampoAutor inicial={inicial} alCambiar={alCambiar} />
        </QueryClientProvider>,
    );
    return { alCambiar, usuario: userEvent.setup() };
}

const caja = () => screen.getByLabelText('Buscar autor');
const cambiar = () => screen.getByRole('button', { name: 'Cambiar autor' });

describe('CampoAutor', () => {
    it('no pregunta a la API hasta que se escribe', () => {
        dibujar();
        expect(screen.getByRole('group', { name: 'Autor' })).toBeInTheDocument();
        expect(caja()).not.toHaveFocus();
        expect(api.listarAutoresParaSelector).not.toHaveBeenCalled();
    });

    it('busca, elige y deja el foco en «Cambiar autor»', async () => {
        responder([autor(7, 'Jorge Luis Borges', 3)]);
        const { alCambiar, usuario } = dibujar();
        await usuario.type(caja(), 'borges');
        await usuario.click(
            await screen.findByRole('button', { name: 'Jorge Luis Borges 3 libros' }),
        );
        expect(api.listarAutoresParaSelector).toHaveBeenCalledExactlyOnceWith('borges');
        expect(alCambiar).toHaveBeenCalledExactlyOnceWith(7);
        expect(screen.getByText('Jorge Luis Borges')).toBeInTheDocument();
        expect(screen.queryByLabelText('Buscar autor')).not.toBeInTheDocument();
        expect(cambiar()).toHaveFocus();
    });

    it('distingue a dos autores con el mismo nombre por sus libros', async () => {
        responder([autor(7, 'Gabriel García Márquez', 4), autor(8, 'Gabriel García Márquez', 0)]);
        const { alCambiar, usuario } = dibujar();
        await usuario.type(caja(), 'garcia{Enter}');
        expect(await screen.findByText('2 autores')).toBeInTheDocument();
        await usuario.click(
            screen.getByRole('button', { name: 'Gabriel García Márquez 0 libros' }),
        );
        expect(alCambiar).toHaveBeenCalledWith(8);
    });

    it('avisa cuando hay más coincidencias de las que muestra', async () => {
        responder([autor(7, 'Ana Uno'), autor(8, 'Ana Dos')], 34);
        const { usuario } = dibujar();
        await usuario.type(caja(), 'ana{Enter}');
        expect(
            await screen.findByText('Mostramos 2 de 34 autores. Escribe más para acotar.'),
        ).toBeInTheDocument();
    });

    it('sin resultados lo dice', async () => {
        responder([]);
        const { usuario } = dibujar();
        await usuario.type(caja(), 'zzz{Enter}');
        await waitFor(() =>
            expect(screen.getByRole('status')).toHaveTextContent(
                'No encontramos autores con esa búsqueda.',
            ),
        );
    });

    it('si falla lo dice, y Reintentar lo recupera', async () => {
        vi.mocked(api.listarAutoresParaSelector).mockRejectedValueOnce(
            new ErrorApi('x', { status: 500 }),
        );
        const { usuario } = dibujar();
        await usuario.type(caja(), 'borges{Enter}');
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'No pudimos cargar los autores.',
        );
        responder([autor(7, 'Jorge Luis Borges')]);
        await usuario.click(screen.getByRole('button', { name: 'Reintentar' }));
        expect(
            await screen.findByRole('button', { name: /^Jorge Luis Borges/ }),
        ).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('cancelar conserva el autor actual y devuelve el foco', async () => {
        const { alCambiar, usuario } = dibujar(CORTAZAR);
        await usuario.click(cambiar());
        expect(caja()).toHaveFocus();
        expect(screen.getByText('Julio Cortázar')).toBeInTheDocument();
        await usuario.click(screen.getByRole('button', { name: 'Cancelar' }));
        expect(cambiar()).toHaveFocus();
        expect(screen.getByText('Julio Cortázar')).toBeInTheDocument();
        expect(alCambiar).not.toHaveBeenCalled();
    });

    it('se puede cambiar de autor solo con el teclado', async () => {
        responder([autor(7, 'Jorge Luis Borges'), autor(8, 'Norah Borges')]);
        const { alCambiar, usuario } = dibujar(CORTAZAR);
        await usuario.tab();
        await usuario.keyboard('{Enter}borges{Enter}');
        await screen.findByText('2 autores');
        await usuario.tab();
        await usuario.tab();
        await usuario.keyboard('{Enter}');
        expect(alCambiar).toHaveBeenCalledExactlyOnceWith(8);
        expect(cambiar()).toHaveFocus();
    });
});
