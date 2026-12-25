// @vitest-environment jsdom
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { BotonFavorito } from './boton-favorito';
import { MisFavoritos } from './mis-favoritos';

const parametros = vi.fn();
const api = vi.hoisted(() => ({
    listarFavoritos: vi.fn(),
    listarIdsFavoritos: vi.fn(),
    marcarFavorito: vi.fn(),
    desmarcarFavorito: vi.fn(),
}));
vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(parametros()),
    useRouter: () => ({ replace: vi.fn() }),
    usePathname: () => '/favoritos',
}));
vi.mock('@/shared/auth/sesion', () => ({
    useSesion: () => ({ sesion: { estado: 'autenticado', usuario: { id: 5 } } }),
}));
vi.mock('../api', () => api);

const pagina = (ids: number[], total = ids.length, numero = 1) => ({
    data: ids.map((id) => ({ id, titulo: `Libro ${id}` })),
    paginacion: { pagina: numero, limite: 24, total, totalPaginas: Math.ceil(total / 24) },
});

let ids: number[];

beforeEach(() => {
    vi.resetAllMocks();
    parametros.mockReturnValue('');
    ids = [1, 2];
    api.listarIdsFavoritos.mockImplementation(async () => [...ids]);
    api.listarFavoritos.mockImplementation(async () => pagina(ids));
    api.marcarFavorito.mockImplementation(async (id: number) => {
        ids = [id, ...ids];
    });
    api.desmarcarFavorito.mockImplementation(async (id: number) => {
        ids = ids.filter((x) => x !== id);
    });
});

afterEach(() => {
    onlineManager.setOnline(true);
});

/** `fuera`: un corazón que no está en la lista, como los del catálogo. */
function dibujar(fuera?: ReactNode) {
    const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const contenido = () => (
        <QueryClientProvider client={cliente}>
            {fuera}
            <MisFavoritos cargando={<p>Cargando</p>}>
                {(libros) =>
                    libros.map((l) => (
                        <article key={l.id}>
                            <h2>{l.titulo}</h2>
                            <BotonFavorito libroId={l.id} titulo={l.titulo} />
                        </article>
                    ))
                }
            </MisFavoritos>
        </QueryClientProvider>
    );
    const { rerender } = render(contenido());
    return { redibujar: () => rerender(contenido()) };
}

const corazon = (id: number) => screen.findByRole('button', { name: `Favorito: «Libro ${id}»` });

/** Espera a que se relean los ids: si la lista se releyera, sería en ese mismo momento. */
async function esperarRelecturaDeIds(accion: () => Promise<void> | void) {
    const lecturas = api.listarIdsFavoritos.mock.calls.length;
    await accion();
    await waitFor(() => expect(api.listarIdsFavoritos.mock.calls.length).toBeGreaterThan(lecturas));
}

describe('MisFavoritos', () => {
    it('muestra la carga y después los libros con su total', async () => {
        dibujar();
        expect(screen.getByText('Cargando')).toBeInTheDocument();
        expect(await screen.findAllByRole('article')).toHaveLength(2);
        expect(await screen.findByText('2 libros guardados')).toBeInTheDocument();
    });

    it('al quitar uno baja el total, pero la tarjeta se queda y se puede volver a marcar', async () => {
        dibujar();
        const boton = await corazon(1);

        await esperarRelecturaDeIds(() => userEvent.click(boton));
        expect(await screen.findByText('1 libro guardado')).toBeInTheDocument();
        expect(boton).toHaveAttribute('aria-pressed', 'false');
        expect(screen.getAllByRole('article')).toHaveLength(2);

        await esperarRelecturaDeIds(() => userEvent.click(boton));
        expect(await screen.findByText('2 libros guardados')).toBeInTheDocument();
        expect(boton).toHaveAttribute('aria-pressed', 'true');
        expect(api.listarFavoritos).toHaveBeenCalledOnce();
    });

    it('recuperar la conexión no se lleva la tarjeta que se acaba de quitar', async () => {
        dibujar();
        const boton = await corazon(1);
        await esperarRelecturaDeIds(() => userEvent.click(boton));

        await esperarRelecturaDeIds(() =>
            act(() => {
                onlineManager.setOnline(false);
                onlineManager.setOnline(true);
            }),
        );
        expect(api.listarFavoritos).toHaveBeenCalledOnce();
        expect(screen.getAllByRole('article')).toHaveLength(2);
    });

    it('un libro que aún se estaba guardando al entrar aparece cuando la API lo confirma', async () => {
        let confirmar = () => {};
        api.marcarFavorito.mockImplementation(
            (id: number) =>
                new Promise<void>((resolver) => {
                    confirmar = () => {
                        ids = [id, ...ids];
                        resolver();
                    };
                }),
        );
        dibujar(<BotonFavorito libroId={3} titulo="Libro 3" />);
        await userEvent.click(await corazon(3));
        await waitFor(() => expect(api.marcarFavorito).toHaveBeenCalledOnce());
        expect(await screen.findAllByRole('article')).toHaveLength(2);

        confirmar();
        await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));
    });

    it('sin favoritos explica cómo guardar el primero', async () => {
        ids = [];
        dibujar();
        expect(
            await screen.findByRole('heading', { name: 'Aún no tienes favoritos' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver catálogo' })).toHaveAttribute('href', '/');
    });

    it('al pasar de página conserva el foco mientras carga la siguiente', async () => {
        api.listarFavoritos.mockResolvedValueOnce(pagina([1, 2], 60));
        const { redibujar } = dibujar();
        const siguiente = await screen.findByRole('link', { name: 'Siguiente' });
        expect(siguiente).toHaveAttribute('href', '/favoritos?pagina=2');
        siguiente.focus();

        let responder = () => {};
        api.listarFavoritos.mockReturnValueOnce(
            new Promise((resolver) => {
                responder = () => resolver(pagina([3], 60, 2));
            }),
        );
        parametros.mockReturnValue('pagina=2');
        redibujar();
        await waitFor(() => expect(api.listarFavoritos).toHaveBeenLastCalledWith(2));
        expect(screen.queryByText('Cargando')).not.toBeInTheDocument();
        expect(siguiente).toHaveFocus();

        responder();
        expect(await screen.findByText('Página 2 de 3')).toBeInTheDocument();
        expect(siguiente).toHaveFocus();
    });

    it('pide la página de la URL y, si no existe, ofrece volver', async () => {
        parametros.mockReturnValue('pagina=9');
        api.listarFavoritos.mockResolvedValue(pagina([], 30, 9));
        dibujar();
        expect(await screen.findByRole('link', { name: /primera página/ })).toHaveAttribute(
            'href',
            '/favoritos',
        );
        expect(api.listarFavoritos).toHaveBeenCalledWith(9);
    });

    it('si falla lo explica y permite reintentar', async () => {
        api.listarFavoritos.mockRejectedValueOnce(new ErrorApi('x', { status: 500 }));
        dibujar();
        expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar');
        await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findAllByRole('article')).toHaveLength(2);
    });
});
