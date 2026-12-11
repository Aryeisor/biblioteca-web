// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { Boton } from './boton';
import { DialogoConfirmacion } from './dialogo-confirmacion';

function preparar(alConfirmar: () => Promise<void>) {
    const user = userEvent.setup();
    render(
        <DialogoConfirmacion
            disparador={<Boton variante="destructivo">Eliminar autor</Boton>}
            titulo="¿Eliminar a Juan Rulfo?"
            descripcion="Esta acción no se puede deshacer."
            textoConfirmar="Eliminar"
            textoConfirmando="Eliminando…"
            alConfirmar={alConfirmar}
        />,
    );
    return { user };
}

describe('DialogoConfirmacion', () => {
    it('al abrir, el foco empieza en "Cancelar" (la opción segura)', async () => {
        const { user } = preparar(vi.fn());
        await user.click(screen.getByRole('button', { name: 'Eliminar autor' }));

        const dialogo = await screen.findByRole('alertdialog', { name: '¿Eliminar a Juan Rulfo?' });
        expect(dialogo).toHaveAccessibleDescription('Esta acción no se puede deshacer.');
        expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    });

    it('Enter sobre el foco inicial cancela: nadie borra algo por accidente', async () => {
        const alConfirmar = vi.fn();
        const { user } = preparar(alConfirmar);
        await user.click(screen.getByRole('button', { name: 'Eliminar autor' }));
        await screen.findByRole('alertdialog');

        await user.keyboard('{Enter}');
        await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
        expect(alConfirmar).not.toHaveBeenCalled();
    });

    it('Escape cierra sin confirmar', async () => {
        const alConfirmar = vi.fn();
        const { user } = preparar(alConfirmar);
        await user.click(screen.getByRole('button', { name: 'Eliminar autor' }));
        await screen.findByRole('alertdialog');

        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
        expect(alConfirmar).not.toHaveBeenCalled();
    });

    it('confirmar ejecuta la acción y cierra', async () => {
        const alConfirmar = vi.fn().mockResolvedValue(undefined);
        const { user } = preparar(alConfirmar);
        await user.click(screen.getByRole('button', { name: 'Eliminar autor' }));
        await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

        expect(alConfirmar).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    });

    it('si falla, el diálogo sigue abierto y explica por qué', async () => {
        const alConfirmar = vi.fn().mockRejectedValue(
            new ErrorApi('El autor tiene libros en el catálogo.', {
                status: 409,
                code: 'REGISTRO_RELACIONADO',
            }),
        );
        const { user } = preparar(alConfirmar);
        await user.click(screen.getByRole('button', { name: 'Eliminar autor' }));
        await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'El autor tiene libros en el catálogo.',
        );
        expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    });
});
