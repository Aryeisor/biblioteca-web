// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { BotonFavorito } from './boton-favorito';
import { FavoritosRecientes } from './favoritos-recientes';

const sesion = vi.fn();
const api = vi.hoisted(() => ({
    listarFavoritos: vi.fn(),
    listarIdsFavoritos: vi.fn(),
    marcarFavorito: vi.fn(),
    desmarcarFavorito: vi.fn(),
}));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace: vi.fn() }),
    usePathname: () => '/',
}));
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));
vi.mock('../api', () => api);

const conLibros = (...ids: number[]) => ({
    data: ids.map((id) => ({ id, titulo: `Libro ${id}` })),
});

beforeEach(() => {
    vi.resetAllMocks();
    sesion.mockReturnValue({ estado: 'autenticado', usuario: { id: 5 } });
    api.listarIdsFavoritos.mockResolvedValue([1]);
    api.listarFavoritos.mockResolvedValue(conLibros(1));
});

function dibujar() {
    const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
        <QueryClientProvider client={cliente}>
            <FavoritosRecientes cargando={<p>Cargando</p>}>
                {(libros) => libros.map((l) => <h3 key={l.id}>{l.titulo}</h3>)}
            </FavoritosRecientes>
            {/* Una tarjeta del catálogo, debajo de la fila. */}
            <BotonFavorito libroId={2} titulo="Ficciones" />
        </QueryClientProvider>,
    );
    return cliente;
}

describe('FavoritosRecientes', () => {
    it('sin sesión no muestra nada ni pregunta a la API', () => {
        sesion.mockReturnValue({ estado: 'anonimo' });
        dibujar();
        expect(screen.queryByText('Cargando')).not.toBeInTheDocument();
        expect(api.listarFavoritos).not.toHaveBeenCalled();
    });

    it('muestra la carga y después los libros', async () => {
        dibujar();
        expect(screen.getByText('Cargando')).toBeInTheDocument();
        expect(await screen.findByRole('heading', { name: 'Libro 1' })).toBeInTheDocument();
    });

    it('sin favoritos no ocupa lugar', async () => {
        api.listarFavoritos.mockResolvedValue(conLibros());
        dibujar();
        await waitFor(() => expect(screen.queryByText('Cargando')).not.toBeInTheDocument());
        expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });

    it('si falla lo explica y permite reintentar', async () => {
        api.listarFavoritos.mockRejectedValueOnce(new ErrorApi('x', { status: 500 }));
        dibujar();
        expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar');
        await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('heading', { name: 'Libro 1' })).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('si falla una relectura conserva los libros que ya mostraba', async () => {
        const cliente = dibujar();
        await screen.findByRole('heading', { name: 'Libro 1' });
        api.listarFavoritos.mockRejectedValueOnce(new ErrorApi('x', { status: 500 }));
        await act(() => cliente.refetchQueries({ queryKey: ['favoritos', 'recientes'] }));

        expect(api.listarFavoritos).toHaveBeenCalledTimes(2);
        expect(screen.getByRole('heading', { name: 'Libro 1' })).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('marcar un libro del catálogo no mueve la página: la fila no se relee', async () => {
        dibujar();
        await screen.findByRole('heading', { name: 'Libro 1' });
        const corazon = await screen.findByRole('button', { name: 'Favorito: «Ficciones»' });
        const lecturas = api.listarIdsFavoritos.mock.calls.length;
        await userEvent.click(corazon);

        // La relectura de los ids indica que el cambio terminó.
        await waitFor(() =>
            expect(api.listarIdsFavoritos.mock.calls.length).toBeGreaterThan(lecturas),
        );
        expect(api.listarFavoritos).toHaveBeenCalledOnce();
    });
});
