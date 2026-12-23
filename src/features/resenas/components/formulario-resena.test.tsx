// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { FormularioResena } from './formulario-resena';

const existente = {
    id: 9,
    libro_id: 1,
    usuario_id: 2,
    autor_nombre: 'Yo',
    puntuacion: 3,
    texto: 'Regular',
    creado_en: '2026-12-01T15:00:00.000Z',
    actualizado_en: '2026-12-01T15:00:00.000Z',
};

describe('FormularioResena', () => {
    it('sin puntuación no envía y explica por qué', async () => {
        const alGuardar = vi.fn();
        render(<FormularioResena resena={null} alGuardar={alGuardar} />);

        await userEvent.click(screen.getByRole('button', { name: 'Publicar reseña' }));

        expect(await screen.findByText('Elige una puntuación.')).toBeInTheDocument();
        expect(alGuardar).not.toHaveBeenCalled();
    });

    it('envía la puntuación como número y el texto vacío como null', async () => {
        const alGuardar = vi.fn().mockResolvedValue(undefined);
        render(<FormularioResena resena={null} alGuardar={alGuardar} />);

        await userEvent.click(screen.getByRole('radio', { name: /4 estrellas/ }));
        await userEvent.click(screen.getByRole('button', { name: 'Publicar reseña' }));

        expect(alGuardar).toHaveBeenCalledWith({ puntuacion: 4, texto: null });
    });

    it('al editar parte de la reseña guardada', async () => {
        const alGuardar = vi.fn().mockResolvedValue(undefined);
        render(<FormularioResena resena={existente} alGuardar={alGuardar} />);

        expect(screen.getByRole('radio', { name: /3 estrellas/ })).toBeChecked();
        expect(screen.getByLabelText(/Comentario/)).toHaveValue('Regular');

        await userEvent.click(screen.getByRole('button', { name: 'Actualizar reseña' }));
        expect(alGuardar).toHaveBeenCalledWith({ puntuacion: 3, texto: 'Regular' });
    });

    it('decide el mensaje del 403 por code', async () => {
        const alGuardar = vi
            .fn()
            .mockRejectedValue(
                new ErrorApi('x', { status: 403, code: 'RESENA_REQUIERE_PRESTAMO' }),
            );
        render(<FormularioResena resena={null} alGuardar={alGuardar} />);

        await userEvent.click(screen.getByRole('radio', { name: /5 estrellas/ }));
        await userEvent.click(screen.getByRole('button', { name: 'Publicar reseña' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('hayas tenido prestado');
    });

    it('un 400 sin errores por campo igual se explica', async () => {
        const alGuardar = vi
            .fn()
            .mockRejectedValue(
                new ErrorApi('Datos inválidos', { status: 400, code: 'VALIDACION_FALLIDA' }),
            );
        render(<FormularioResena resena={null} alGuardar={alGuardar} />);

        await userEvent.click(screen.getByRole('radio', { name: /5 estrellas/ }));
        await userEvent.click(screen.getByRole('button', { name: 'Publicar reseña' }));

        expect(await screen.findByRole('alert')).toBeInTheDocument();
    });

    it('un 400 con errores por campo los pone junto al campo', async () => {
        const alGuardar = vi.fn().mockRejectedValue(
            new ErrorApi('Datos inválidos', {
                status: 400,
                code: 'VALIDACION_FALLIDA',
                errores: [{ campo: 'texto', mensaje: 'Texto no válido' }],
            }),
        );
        render(<FormularioResena resena={null} alGuardar={alGuardar} />);

        await userEvent.click(screen.getByRole('radio', { name: /5 estrellas/ }));
        await userEvent.click(screen.getByRole('button', { name: 'Publicar reseña' }));

        expect(await screen.findByText('Texto no válido')).toBeInTheDocument();
    });
});
