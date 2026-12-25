// @vitest-environment jsdom
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi, ErrorRed } from '@/shared/api/errores';
import { BotonFavorito } from './boton-favorito';

const sesion = vi.fn();
const api = vi.hoisted(() => ({
    listarIdsFavoritos: vi.fn(),
    marcarFavorito: vi.fn(),
    desmarcarFavorito: vi.fn(),
}));
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));
vi.mock('../api', () => api);

let guardados: number[];

beforeEach(() => {
    vi.resetAllMocks();
    guardados = [2];
    sesion.mockReturnValue({ estado: 'autenticado', usuario: { id: 5 } });
    api.listarIdsFavoritos.mockImplementation(async () => [...guardados]);
    api.marcarFavorito.mockImplementation(async (id: number) => {
        guardados.push(id);
    });
    api.desmarcarFavorito.mockImplementation(async (id: number) => {
        guardados = guardados.filter((g) => g !== id);
    });
});

afterEach(() => {
    onlineManager.setOnline(true);
});

function dibujar() {
    render(
        <QueryClientProvider
            client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
        >
            <BotonFavorito libroId={1} titulo="Rayuela" />
            <BotonFavorito libroId={2} titulo="Ficciones" />
        </QueryClientProvider>,
    );
}

const corazon = (titulo: string) => screen.findByRole('button', { name: `Favorito: «${titulo}»` });

describe('BotonFavorito', () => {
    it('sin sesión lleva al login, recuerda el libro y no pregunta a la API', () => {
        sesion.mockReturnValue({ estado: 'anonimo' });
        dibujar();
        expect(
            screen.getByRole('link', {
                name: 'Favorito: inicia sesión para guardar «Rayuela»',
            }),
        ).toHaveAttribute('href', '/login?volverA=%2Flibros%2F1');
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(api.listarIdsFavoritos).not.toHaveBeenCalled();
    });

    it('pinta todos los corazones con una sola petición', async () => {
        dibujar();
        expect(await corazon('Rayuela')).toHaveAttribute('aria-pressed', 'false');
        expect(await corazon('Ficciones')).toHaveAttribute('aria-pressed', 'true');
        expect(api.listarIdsFavoritos).toHaveBeenCalledOnce();
    });

    it('si no se pudo leer la lista no muestra un corazón que podría mentir', async () => {
        const fallo = Promise.reject(new ErrorApi('x', { status: 500 }));
        api.listarIdsFavoritos.mockReturnValue(fallo);
        dibujar();
        await expect(fallo).rejects.toThrow();
        await waitFor(() => expect(api.listarIdsFavoritos).toHaveBeenCalledOnce());
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('cambia al instante, sin esperar la respuesta', async () => {
        api.marcarFavorito.mockReturnValue(new Promise(() => {}));
        dibujar();
        await userEvent.click(await corazon('Rayuela'));
        await waitFor(async () =>
            expect(await corazon('Rayuela')).toHaveAttribute('aria-pressed', 'true'),
        );
    });

    it('en el límite vuelve atrás y explica qué hacer', async () => {
        api.marcarFavorito.mockRejectedValue(
            new ErrorApi('x', { status: 409, code: 'LIMITE_FAVORITOS' }),
        );
        dibujar();
        await userEvent.click(await corazon('Rayuela'));

        // Advertencia (role="status") y no error: no falló nada, hay una salida.
        expect(await screen.findByRole('status')).toHaveTextContent('máximo de favoritos');
        expect(await corazon('Rayuela')).toHaveAttribute('aria-pressed', 'false');
    });

    it('sin conexión vuelve atrás y avisa, en vez de quedar marcado', async () => {
        api.marcarFavorito.mockRejectedValue(new ErrorRed());
        dibujar();
        await corazon('Rayuela');
        onlineManager.setOnline(false);
        await userEvent.click(await corazon('Rayuela'));

        expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar');
        expect(await corazon('Rayuela')).toHaveAttribute('aria-pressed', 'false');
    });

    it('el fallo de un libro no borra el cambio de otro', async () => {
        let fallar = () => {};
        api.marcarFavorito.mockReturnValue(
            new Promise((_, rechazar) => {
                fallar = () => rechazar(new ErrorApi('x', { status: 500 }));
            }),
        );
        dibujar();
        await userEvent.click(await corazon('Rayuela'));
        // Sigue en curso cuando Rayuela falla: aún no hay relectura que tape un error al deshacer.
        api.desmarcarFavorito.mockReturnValue(new Promise(() => {}));
        await userEvent.click(await corazon('Ficciones'));
        fallar();

        expect(await screen.findByRole('alert')).toBeInTheDocument();
        expect(await corazon('Rayuela')).toHaveAttribute('aria-pressed', 'false');
        expect(await corazon('Ficciones')).toHaveAttribute('aria-pressed', 'false');
    });

    it('con clics rápidos la API recibe los cambios en orden', async () => {
        const orden: string[] = [];
        api.marcarFavorito.mockImplementation(async () => {
            await new Promise((r) => setTimeout(r, 40)); // el primero tarda más
            orden.push('marcar');
            guardados.push(1);
        });
        api.desmarcarFavorito.mockImplementation(async () => {
            orden.push('desmarcar');
            guardados = guardados.filter((g) => g !== 1);
        });
        dibujar();
        await userEvent.click(await corazon('Rayuela'));
        await waitFor(async () =>
            expect(await corazon('Rayuela')).toHaveAttribute('aria-pressed', 'true'),
        );
        await userEvent.click(await corazon('Rayuela'));

        await waitFor(() => expect(orden).toEqual(['marcar', 'desmarcar']));
        expect(await corazon('Rayuela')).toHaveAttribute('aria-pressed', 'false');
    });
});
