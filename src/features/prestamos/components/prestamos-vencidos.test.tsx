// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Activity } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import type { Prestamo } from '@/shared/api/tipos';
import * as api from '../api';
import { PrestamosVencidos } from './prestamos-vencidos';

const sesion = vi.fn();
const alCambiarStock = vi.fn();

vi.mock('../api');
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));

const anio = new Date().getFullYear();
const prestamo = (id: number, libro: string, usuario: string, vence: string): Prestamo => ({
    id,
    libro,
    usuario,
    libro_id: id,
    usuario_id: id + 100,
    portada: null,
    fecha_prestamo: `${anio}-01-01T17:00:00.000Z`,
    fecha_vencimiento: `${anio}-${vence}T17:00:00.000Z`,
    fecha_devolucion: null,
    vencido: true,
});
const RAYUELA = prestamo(1, 'Rayuela', 'Ana', '02-20');
const FICCIONES = prestamo(2, 'Ficciones', 'Beto', '02-10');
const BESTIARIO = prestamo(3, 'Bestiario', 'Carla', '03-01');

/** Lo que tiene el servidor: devolver lo cambia, como en la API. */
let vencidos: Prestamo[];
const pagina = (data: Prestamo[], siguienteCursor: string | null = null) => ({
    data,
    paginacion: { limite: 100, siguienteCursor },
});
const cerrar = (id: number) => {
    const cerrado = vencidos.find((p) => p.id === id) as Prestamo;
    vencidos = vencidos.filter((p) => p.id !== id);
    return cerrado;
};

beforeEach(() => {
    vi.resetAllMocks();
    sesion.mockReturnValue({ estado: 'autenticado', usuario: { id: 9, rol: 'bibliotecario' } });
    // Nunca termina: el foco no puede depender de que Next vacíe su caché.
    alCambiarStock.mockReturnValue(new Promise(() => {}));
    vencidos = [BESTIARIO, RAYUELA, FICCIONES];
    vi.mocked(api.listarPrestamos).mockImplementation(async () => pagina(vencidos));
    vi.mocked(api.devolverPrestamo).mockImplementation(async (id) => cerrar(id));
});

function dibujar() {
    const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const contenido = (visible: boolean) => (
        <QueryClientProvider client={cliente}>
            <Activity mode={visible ? 'visible' : 'hidden'}>
                <PrestamosVencidos alCambiarStock={alCambiarStock} />
            </Activity>
        </QueryClientProvider>
    );
    const { rerender } = render(contenido(true));
    return { mostrar: (visible: boolean) => rerender(contenido(visible)) };
}

const filas = async () =>
    within(await screen.findByRole('list', { name: 'Préstamos vencidos' })).getAllByRole(
        'listitem',
    );
const devolver = (nombre: string) => screen.findByRole('button', { name: `Devolver ${nombre}` });
const fila = (libro: string) => screen.getByText(libro).closest('li');

describe('PrestamosVencidos: la lista', () => {
    it('un lector no entra ni pide los préstamos', () => {
        sesion.mockReturnValue({ estado: 'autenticado', usuario: { id: 5, rol: 'lector' } });
        dibujar();
        expect(screen.getByText('No tienes acceso a esta página')).toBeVisible();
        expect(api.listarPrestamos).not.toHaveBeenCalled();
    });

    it('muestra los de todos, con el más atrasado primero', async () => {
        dibujar();
        const [primera, segunda, tercera] = await filas();
        expect(primera).toHaveTextContent('Ficciones');
        expect(primera).toHaveTextContent('Venció el 10 de febrero');
        expect(segunda).toHaveTextContent('Rayuela');
        expect(tercera).toHaveTextContent('Bestiario');
        expect(screen.getByText('3 préstamos vencidos')).toBeVisible();
        expect(vi.mocked(api.listarPrestamos).mock.calls[0]?.[0]).not.toHaveProperty('usuarioId');
    });

    it('con varias páginas las lee todas: el más atrasado viene en la última', async () => {
        vi.mocked(api.listarPrestamos).mockImplementation(async ({ cursor }) =>
            cursor === 'dos' ? pagina([FICCIONES]) : pagina([BESTIARIO, RAYUELA], 'dos'),
        );
        dibujar();
        expect((await filas())[0]).toHaveTextContent('Ficciones');
        expect(screen.getByText('3 préstamos vencidos')).toBeVisible();
        expect(api.listarPrestamos).toHaveBeenCalledTimes(2);
    });

    it('el nombre abre a la persona en el mostrador', async () => {
        dibujar();
        expect(await screen.findByRole('link', { name: 'Atender a Ana' })).toHaveAttribute(
            'href',
            '/panel/mostrador?usuario=101',
        );
    });

    it('sin vencidos lo dice', async () => {
        vencidos = [];
        dibujar();
        expect(
            await screen.findByRole('heading', { name: 'Nadie tiene préstamos vencidos' }),
        ).toBeVisible();
    });

    it('si falla lo dice, y Reintentar lo recupera', async () => {
        vi.mocked(api.listarPrestamos).mockRejectedValueOnce(new ErrorApi('x', { status: 500 }));
        dibujar();
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'No pudimos cargar los préstamos vencidos.',
        );
        await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
        expect(await filas()).toHaveLength(3);
    });
});

describe('PrestamosVencidos: devolver', () => {
    it('quita la fila, lo confirma y pasa el foco a la siguiente', async () => {
        dibujar();
        await userEvent.click(await devolver('«Ficciones» de Beto'));
        expect(await screen.findByRole('status')).toHaveTextContent('«Ficciones» devuelto.');
        await waitFor(() => expect(screen.queryByText('Ficciones')).not.toBeInTheDocument());
        expect(fila('Rayuela')).toHaveFocus();
        expect(screen.getByText('2 préstamos vencidos')).toBeVisible();
        expect(alCambiarStock).toHaveBeenCalledOnce();
    });

    it('la última de la lista pasa el foco a la anterior', async () => {
        dibujar();
        await userEvent.click(await devolver('«Bestiario» de Carla'));
        await waitFor(() => expect(screen.queryByText('Bestiario')).not.toBeInTheDocument());
        expect(fila('Rayuela')).toHaveFocus();
    });

    it('si no queda ninguna, el foco va al título', async () => {
        vencidos = [RAYUELA];
        dibujar();
        await userEvent.click(await devolver('«Rayuela» de Ana'));
        expect(await screen.findByText('Nadie tiene préstamos vencidos')).toBeVisible();
        expect(screen.getByRole('heading', { name: 'Préstamos vencidos' })).toHaveFocus();
    });

    it('si otra persona lo recibió antes, lo dice y la fila se va', async () => {
        vi.mocked(api.devolverPrestamo).mockImplementation(async (id) => {
            cerrar(id);
            throw new ErrorApi('x', { status: 409 });
        });
        dibujar();
        await userEvent.click(await devolver('«Ficciones» de Beto'));
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Este préstamo ya estaba devuelto.',
        );
        await waitFor(() => expect(screen.queryByText('Ficciones')).not.toBeInTheDocument());
        expect(fila('Rayuela')).toHaveFocus();
    });

    it('si falla, la fila y el foco se quedan', async () => {
        vi.mocked(api.devolverPrestamo).mockRejectedValue(new ErrorApi('x', { status: 500 }));
        dibujar();
        const boton = await devolver('«Ficciones» de Beto');
        await userEvent.click(boton);
        expect(await screen.findByRole('alert')).toBeVisible();
        expect(boton).toHaveFocus();
        expect(boton).toHaveAccessibleName('Devolver «Ficciones» de Beto');
    });

    it('dos a la vez: cada fila sigue en curso hasta que termina la suya', async () => {
        const terminar = new Map<number, () => void>();
        vi.mocked(api.devolverPrestamo).mockImplementation(
            (id) => new Promise((resolver) => terminar.set(id, () => resolver(cerrar(id)))),
        );
        dibujar();
        await userEvent.click(await devolver('«Ficciones» de Beto'));
        await userEvent.click(await devolver('«Rayuela» de Ana'));
        expect(screen.getAllByRole('button', { name: /^Devolviendo…/ })).toHaveLength(2);

        // Termina la primera: el foco ya estaba en la otra fila y no se mueve.
        terminar.get(FICCIONES.id)?.();
        await waitFor(() => expect(screen.queryByText('Ficciones')).not.toBeInTheDocument());
        expect(screen.getByRole('button', { name: 'Devolviendo… «Rayuela» de Ana' })).toHaveFocus();
    });

    it('al salir de la página y volver, el aviso ya no está', async () => {
        const { mostrar } = dibujar();
        await userEvent.click(await devolver('«Ficciones» de Beto'));
        await screen.findByText('«Ficciones» devuelto.');
        mostrar(false);
        mostrar(true);
        expect(await filas()).toHaveLength(2);
        expect(screen.queryByText('«Ficciones» devuelto.')).not.toBeInTheDocument();
    });
});
