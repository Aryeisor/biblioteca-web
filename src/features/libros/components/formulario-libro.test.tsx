// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import type { Libro, LibroDetalle } from '@/shared/api/tipos';
import * as api from '../api';
import { FormularioLibro } from './formulario-libro';

vi.mock('../api');

const LIBRO: Libro = {
    id: 3,
    titulo: 'Rayuela',
    isbn: null,
    stock: 2,
    autor_id: 1,
    autor: 'Julio Cortázar',
    generos: [{ id: 1, nombre: 'Novela' }],
};
const DETALLE: LibroDetalle = {
    ...LIBRO,
    descripcion: 'Una novela para armar.',
    resenas_resumen: {
        total: 0,
        promedio: null,
        distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    },
};

/** Monta el formulario con la API simulada y hace clic en el disparador. */
async function abrir(libro: Libro | null) {
    vi.mocked(api.listarAutoresParaSelector).mockResolvedValue({
        data: [],
        paginacion: { pagina: 1, limite: 100, total: 0, totalPaginas: 0 },
    });
    vi.mocked(api.listarGenerosCliente).mockResolvedValue({ data: LIBRO.generos });
    // Sin reintentos: un error simulado debe verse al instante, no tras tres intentos.
    const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
        <QueryClientProvider client={cliente}>
            <FormularioLibro
                libro={libro}
                disparador={<button>Abrir</button>}
                alGuardar={vi.fn()}
            />
        </QueryClientProvider>,
    );
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole('button', { name: 'Abrir' }));
    return usuario;
}

describe('FormularioLibro al editar', () => {
    it('no deja guardar mientras no llega el libro completo', async () => {
        vi.mocked(api.obtenerLibroCliente).mockReturnValue(new Promise(() => {}));
        await abrir(LIBRO);

        expect(screen.getByRole('status')).toHaveTextContent('Cargando el libro…');
        expect(screen.queryByRole('button', { name: 'Guardar cambios' })).not.toBeInTheDocument();
    });

    it('conserva la descripción y los géneros al guardar sin tocarlos', async () => {
        vi.mocked(api.obtenerLibroCliente).mockResolvedValue(DETALLE);
        vi.mocked(api.actualizarLibro).mockResolvedValue(DETALLE);
        const usuario = await abrir(LIBRO);

        const guardar = await screen.findByRole('button', { name: 'Guardar cambios' });
        expect(screen.getByLabelText('Descripción (opcional)')).toHaveValue(DETALLE.descripcion);
        expect(await screen.findByRole('checkbox', { name: 'Novela' })).toBeChecked();
        await usuario.click(guardar);

        await waitFor(() =>
            expect(api.actualizarLibro).toHaveBeenCalledWith(
                3,
                expect.objectContaining({ descripcion: DETALLE.descripcion, generoIds: [1] }),
            ),
        );
    });

    it('borra la descripción solo cuando la persona la vacía', async () => {
        vi.mocked(api.obtenerLibroCliente).mockResolvedValue(DETALLE);
        vi.mocked(api.actualizarLibro).mockResolvedValue(DETALLE);
        const usuario = await abrir(LIBRO);

        await usuario.clear(await screen.findByLabelText('Descripción (opcional)'));
        await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }));

        await waitFor(() =>
            expect(api.actualizarLibro).toHaveBeenCalledWith(
                3,
                expect.objectContaining({ descripcion: null }),
            ),
        );
    });

    it('si el libro no carga, avisa y ofrece reintentar en lugar del formulario', async () => {
        vi.mocked(api.obtenerLibroCliente).mockRejectedValue(
            new ErrorApi('Sin conexión', { status: 0 }),
        );
        await abrir(LIBRO);

        expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
        expect(screen.queryByLabelText('Descripción (opcional)')).not.toBeInTheDocument();
    });
});

describe('FormularioLibro al crear', () => {
    it('no pide el detalle y abre el formulario vacío', async () => {
        await abrir(null);

        expect(await screen.findByLabelText('Título')).toHaveValue('');
        expect(screen.getByLabelText('Descripción (opcional)')).toHaveValue('');
        expect(await screen.findByRole('checkbox', { name: 'Novela' })).not.toBeChecked();
        expect(api.obtenerLibroCliente).not.toHaveBeenCalled();
    });
});
