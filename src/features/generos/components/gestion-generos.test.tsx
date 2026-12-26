// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import type { GeneroConLibros } from '@/shared/api/tipos';
import * as api from '../api';
import { GestionGeneros } from './gestion-generos';

const sesion = vi.fn();
const alCambiar = vi.fn();

vi.mock('../api');
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));

const CUENTO: GeneroConLibros = { id: 1, nombre: 'Cuento', libros_count: 3 };
const ENSAYO: GeneroConLibros = { id: 2, nombre: 'Ensayo', libros_count: 0 };
const NOVELA: GeneroConLibros = { id: 3, nombre: 'Novela', libros_count: 1 };

const como = (rol: string) => ({ estado: 'autenticado', usuario: { id: 1, rol } });
const listar = (...data: GeneroConLibros[]) =>
    vi.mocked(api.listarGenerosGestion).mockResolvedValue({ data });
const boton = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
    vi.resetAllMocks();
    sesion.mockReturnValue(como('admin'));
    alCambiar.mockResolvedValue(undefined);
    listar(CUENTO, ENSAYO, NOVELA);
});

function dibujar() {
    const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidar = vi.spyOn(cliente, 'invalidateQueries');
    render(
        <QueryClientProvider client={cliente}>
            <GestionGeneros alCambiar={alCambiar} />
        </QueryClientProvider>,
    );
    return { invalidar };
}

async function escribirNombre(nombre: string, enviar: string) {
    const campo = within(screen.getByRole('dialog')).getByLabelText('Nombre');
    await userEvent.clear(campo);
    if (nombre) await userEvent.type(campo, nombre);
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: enviar }));
}

async function eliminarEnsayo() {
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Ensayo' }));
    await userEvent.click(boton('Eliminar género'));
}

describe('GestionGeneros: permisos y lista', () => {
    it('un lector no entra ni pide los géneros', () => {
        sesion.mockReturnValue(como('lector'));
        dibujar();
        expect(screen.queryByRole('heading', { name: 'Géneros' })).not.toBeInTheDocument();
        expect(api.listarGenerosGestion).not.toHaveBeenCalled();
    });

    it('el bibliotecario agrega y renombra, pero no elimina', async () => {
        sesion.mockReturnValue(como('bibliotecario'));
        dibujar();
        expect(await screen.findByRole('button', { name: 'Renombrar Ensayo' })).toBeVisible();
        expect(boton('Agregar género')).toBeVisible();
        expect(screen.queryByRole('button', { name: /^Eliminar/ })).not.toBeInTheDocument();
    });

    it('el administrador solo puede eliminar los que no tienen libros', async () => {
        dibujar();
        await screen.findByText('3 géneros');
        const botones = screen.getAllByRole('button', { name: /^Eliminar/ });
        expect(botones).toHaveLength(1);
        expect(botones[0]).toHaveAccessibleName('Eliminar Ensayo');
    });

    it('cada género con libros enlaza al catálogo filtrado', async () => {
        dibujar();
        expect(await screen.findByRole('link', { name: '3 libros de Cuento' })).toHaveAttribute(
            'href',
            '/?genero=1',
        );
        expect(screen.getByRole('link', { name: '1 libro de Novela' })).toBeVisible();
        expect(screen.getAllByRole('link')).toHaveLength(2);
    });

    it('sin géneros invita a agregar el primero', async () => {
        listar();
        dibujar();
        expect(await screen.findByRole('heading', { name: 'Aún no hay géneros' })).toBeVisible();
    });

    it('si la lista falla lo dice y deja reintentar', async () => {
        vi.mocked(api.listarGenerosGestion).mockRejectedValueOnce(
            new ErrorApi('x', { status: 500 }),
        );
        dibujar();
        expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los géneros');
        await userEvent.click(boton('Reintentar'));
        expect(await screen.findByText('3 géneros')).toBeVisible();
    });
});

describe('GestionGeneros: agregar y renombrar', () => {
    it('agrega, avisa y vacía la caché del navegador y la del servidor', async () => {
        vi.mocked(api.crearGenero).mockResolvedValue({ id: 9, nombre: 'Aventura' });
        const { invalidar } = dibujar();
        await screen.findByText('3 géneros');
        await userEvent.click(boton('Agregar género'));
        await escribirNombre('  Aventura ', 'Agregar género');

        expect(await screen.findByText('Género agregado: Aventura.')).toBeVisible();
        expect(api.crearGenero).toHaveBeenCalledWith('Aventura');
        expect(invalidar).toHaveBeenCalledWith({ queryKey: ['generos'] });
        expect(invalidar).toHaveBeenCalledWith({ queryKey: ['libros'] });
        expect(alCambiar).toHaveBeenCalledOnce();
    });

    it('sin nombre no llama a la API', async () => {
        dibujar();
        await screen.findByText('3 géneros');
        await userEvent.click(boton('Agregar género'));
        await escribirNombre('', 'Agregar género');
        expect(await screen.findByText('Escribe el nombre del género.')).toBeVisible();
        expect(api.crearGenero).not.toHaveBeenCalled();
    });

    it('un nombre repetido se avisa en el campo, con el foco ahí', async () => {
        vi.mocked(api.crearGenero).mockRejectedValue(
            new ErrorApi('x', { status: 409, code: 'REGISTRO_DUPLICADO' }),
        );
        dibujar();
        await screen.findByText('3 géneros');
        await userEvent.click(boton('Agregar género'));
        await escribirNombre('cuento', 'Agregar género');

        const campo = await screen.findByLabelText('Nombre');
        await waitFor(() =>
            expect(campo).toHaveAccessibleDescription('Ya existe un género con ese nombre.'),
        );
        expect(campo).toHaveFocus();
        expect(alCambiar).not.toHaveBeenCalled();
    });

    it('al renombrar dice en cuántos libros se verá', async () => {
        vi.mocked(api.actualizarGenero).mockResolvedValue({ id: 1, nombre: 'Cuentos' });
        dibujar();
        await userEvent.click(await screen.findByRole('button', { name: 'Renombrar Cuento' }));
        expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
            'El cambio se verá en 3 libros.',
        );
        await escribirNombre('Cuentos', 'Guardar cambios');

        expect(await screen.findByText('Género actualizado: Cuentos.')).toBeVisible();
        expect(api.actualizarGenero).toHaveBeenCalledWith(1, 'Cuentos');
    });

    it('si alguien lo eliminó antes, lo avisa en la página y el foco pasa a otra fila', async () => {
        vi.mocked(api.actualizarGenero).mockImplementation(() => {
            listar(CUENTO, ENSAYO);
            return Promise.reject(new ErrorApi('x', { status: 404 }));
        });
        dibujar();
        await userEvent.click(await screen.findByRole('button', { name: 'Renombrar Novela' }));
        await escribirNombre('Novelas', 'Guardar cambios');

        expect(await screen.findByRole('alert')).toHaveTextContent('«Novela» ya no existe');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        // Era la última: el foco va a la que ahora lo es.
        await waitFor(() => expect(screen.getAllByRole('listitem')[1]).toHaveFocus());
    });
});

describe('GestionGeneros: eliminar', () => {
    it('confirma, avisa y pasa el foco a la fila siguiente', async () => {
        vi.mocked(api.eliminarGenero).mockImplementation(() => {
            listar(CUENTO, NOVELA);
            return Promise.resolve();
        });
        dibujar();
        await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Ensayo' }));
        expect(api.eliminarGenero).not.toHaveBeenCalled();
        await userEvent.click(boton('Eliminar género'));

        expect(await screen.findByText('«Ensayo» fue eliminado.')).toBeVisible();
        expect(api.eliminarGenero).toHaveBeenCalledWith(2);
        expect(alCambiar).toHaveBeenCalledOnce();
        await waitFor(() => {
            const fila = screen.getAllByRole('listitem')[1];
            expect(fila).toHaveTextContent('Novela');
            expect(fila).toHaveFocus();
        });
    });

    it('si era el único, el foco pasa al título', async () => {
        listar(ENSAYO);
        vi.mocked(api.eliminarGenero).mockImplementation(() => {
            listar();
            return Promise.resolve();
        });
        dibujar();
        await eliminarEnsayo();
        await waitFor(() => expect(screen.getByRole('heading', { name: 'Géneros' })).toHaveFocus());
    });

    it('un 404 cuenta como éxito: ya no existía', async () => {
        vi.mocked(api.eliminarGenero).mockRejectedValue(new ErrorApi('x', { status: 404 }));
        dibujar();
        await eliminarEnsayo();
        expect(await screen.findByText('«Ensayo» fue eliminado.')).toBeVisible();
    });

    it('si alguien le puso un libro, el motivo sigue visible al releer la lista', async () => {
        vi.mocked(api.eliminarGenero).mockImplementation(() => {
            listar(CUENTO, { ...ENSAYO, libros_count: 1 }, NOVELA);
            return Promise.reject(new ErrorApi('x', { status: 409, code: 'REGISTRO_RELACIONADO' }));
        });
        dibujar();
        await eliminarEnsayo();

        expect(await screen.findByRole('link', { name: '1 libro de Ensayo' })).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent(
            'No se puede eliminar «Ensayo» porque ya tiene libros.',
        );
        await waitFor(() => expect(screen.getAllByRole('listitem')[1]).toHaveFocus());
        expect(alCambiar).not.toHaveBeenCalled();
    });

    it('otro error deja el diálogo abierto con el motivo', async () => {
        vi.mocked(api.eliminarGenero).mockRejectedValue(
            new ErrorApi('x', { status: 403, code: 'PERMISO_DENEGADO' }),
        );
        dibujar();
        await eliminarEnsayo();
        expect(await within(screen.getByRole('alertdialog')).findByRole('alert')).toHaveTextContent(
            'No tienes permiso para hacer esto.',
        );
    });
});
