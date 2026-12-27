// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorRed } from '@/shared/api/errores';
import type { Libro, LibroDetalle } from '@/shared/api/tipos';
import * as api from '../api';
import { DialogoPortada } from './dialogo-portada';

vi.mock('../api');

const SIN_PORTADA: Libro = {
    id: 3,
    titulo: 'Rayuela',
    isbn: null,
    stock: 2,
    autor_id: 1,
    autor: 'Julio Cortázar',
    generos: [],
    portada: null,
};
const CON_PORTADA: Libro = {
    ...SIN_PORTADA,
    portada: { mini: 'http://api.test/a-300.webp', grande: 'http://api.test/a-600.webp' },
};
const IMAGEN = new File(['imagen'], 'portada.png', { type: 'image/png' });

beforeEach(() => {
    vi.resetAllMocks();
    // jsdom no abre imágenes: ni crea direcciones temporales ni dispara `load`.
    URL.createObjectURL = vi.fn(() => 'blob:prueba');
    URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
    Reflect.deleteProperty(URL, 'createObjectURL');
    Reflect.deleteProperty(URL, 'revokeObjectURL');
});

async function abrir(libro: Libro) {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    render(
        <QueryClientProvider client={new QueryClient()}>
            <DialogoPortada libro={libro} alGuardar={alGuardar} />
        </QueryClientProvider>,
    );
    // Sin filtrar por `accept`: la persona puede elegir «Todos los archivos».
    const usuario = userEvent.setup({ applyAccept: false });
    await usuario.click(screen.getByRole('button', { name: /^Portada/ }));
    return { usuario, alGuardar };
}

const vistaPrevia = () => screen.queryByRole('img', { name: 'Vista previa de la portada' });

/** Lo que haría el navegador al terminar de abrir la imagen elegida. */
function abrirImagen(ancho: number, alto: number) {
    const img = screen.getByRole('img', { name: 'Vista previa de la portada' });
    Object.defineProperty(img, 'naturalWidth', { value: ancho });
    Object.defineProperty(img, 'naturalHeight', { value: alto });
    fireEvent.load(img);
}

describe('DialogoPortada', () => {
    it('guarda la imagen elegida, avisa y cierra', async () => {
        vi.mocked(api.guardarPortada).mockResolvedValue({} as LibroDetalle);
        const { usuario, alGuardar } = await abrir(SIN_PORTADA);

        await usuario.upload(screen.getByLabelText('Imagen'), IMAGEN);
        // Hasta abrirla no se conocen sus medidas: todavía no se puede enviar.
        expect(screen.getByRole('button', { name: 'Guardar portada' })).toBeDisabled();
        abrirImagen(600, 900);
        await usuario.click(screen.getByRole('button', { name: 'Guardar portada' }));

        await waitFor(() =>
            expect(alGuardar).toHaveBeenCalledWith('Portada de «Rayuela» guardada.'),
        );
        expect(api.guardarPortada).toHaveBeenCalledWith(3, IMAGEN);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:prueba');
    });

    it.each([
        ['formato', new File(['x'], 'a.pdf', { type: 'application/pdf' }), /Usa una imagen JPEG/],
        [
            'peso',
            new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' }),
            /pesa más de 5 MB/,
        ],
    ])('rechaza por %s sin abrir la imagen', async (_, archivo, motivo) => {
        const { usuario } = await abrir(SIN_PORTADA);
        const campo = screen.getByLabelText('Imagen');
        await usuario.upload(campo, archivo);

        expect(campo).toBeInvalid();
        expect(campo).toHaveAccessibleDescription(motivo);
        expect(vistaPrevia()).not.toBeInTheDocument();
    });

    it('rechaza una imagen pequeña y dice cuánto mide', async () => {
        const { usuario } = await abrir(SIN_PORTADA);
        const campo = screen.getByLabelText('Imagen');
        await usuario.upload(campo, IMAGEN);
        abrirImagen(299, 450);

        expect(campo).toHaveAccessibleDescription(/mide 299 × 450 px/);
        expect(vistaPrevia()).not.toBeInTheDocument();
    });

    it('rechaza un archivo que solo tiene la extensión de imagen', async () => {
        const { usuario } = await abrir(SIN_PORTADA);
        const campo = screen.getByLabelText('Imagen');
        await usuario.upload(campo, IMAGEN);
        fireEvent.error(screen.getByRole('img', { name: 'Vista previa de la portada' }));

        expect(campo).toHaveAccessibleDescription(/No pudimos abrir el archivo/);
    });

    it('tras un rechazo vacía el campo al abrir el selector: se puede elegir el mismo archivo', async () => {
        const { usuario } = await abrir(SIN_PORTADA);
        const campo = screen.getByLabelText<HTMLInputElement>('Imagen');
        await usuario.upload(campo, IMAGEN);
        abrirImagen(100, 100);
        expect(campo.files).toHaveLength(1);

        await usuario.click(campo);
        expect(campo.files).toHaveLength(0);
    });

    it('si la subida falla avisa sin culpar a la imagen, y basta con reintentar', async () => {
        vi.mocked(api.guardarPortada)
            .mockRejectedValueOnce(new ErrorRed())
            .mockResolvedValueOnce({} as LibroDetalle);
        const { usuario, alGuardar } = await abrir(SIN_PORTADA);
        const campo = screen.getByLabelText('Imagen');
        await usuario.upload(campo, IMAGEN);
        abrirImagen(600, 900);
        await usuario.click(screen.getByRole('button', { name: 'Guardar portada' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar.');
        expect(campo).toBeValid();
        expect(vistaPrevia()).toBeInTheDocument();

        await usuario.click(screen.getByRole('button', { name: 'Guardar portada' }));
        await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    });

    it('sin imagen no envía: lo dice y enfoca el campo', async () => {
        const { usuario } = await abrir(SIN_PORTADA);
        await usuario.click(screen.getByRole('button', { name: 'Guardar portada' }));

        const campo = screen.getByLabelText('Imagen');
        expect(campo).toHaveFocus();
        expect(campo).toHaveAccessibleDescription(/Elige una imagen\./);
        expect(api.guardarPortada).not.toHaveBeenCalled();
    });

    it('quitar pide confirmación', async () => {
        vi.mocked(api.quitarPortada).mockResolvedValue(undefined);
        const { usuario, alGuardar } = await abrir(CON_PORTADA);
        expect(screen.getByLabelText('Cambiar la imagen')).toBeInTheDocument();

        await usuario.click(screen.getByRole('button', { name: 'Quitar portada' }));
        const confirmacion = screen.getByRole('alertdialog');
        expect(confirmacion).toHaveTextContent('La imagen se borra.');
        expect(api.quitarPortada).not.toHaveBeenCalled();

        await usuario.click(screen.getByRole('button', { name: 'Quitar portada' }));
        await waitFor(() => expect(alGuardar).toHaveBeenCalledWith('«Rayuela» quedó sin portada.'));
        expect(api.quitarPortada).toHaveBeenCalledWith(3);
    });

    it('un libro sin portada no ofrece quitarla', async () => {
        await abrir(SIN_PORTADA);
        expect(screen.queryByRole('button', { name: 'Quitar portada' })).not.toBeInTheDocument();
    });
});
