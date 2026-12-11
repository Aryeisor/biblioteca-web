// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CampoContrasena } from './campo-contrasena';

describe('CampoContrasena', () => {
    it('oculta la contraseña y el botón "Mostrar" la alterna', async () => {
        const user = userEvent.setup();
        render(<CampoContrasena etiqueta="Contraseña" />);
        const campo = screen.getByLabelText('Contraseña');
        const mostrar = screen.getByRole('button', { name: 'Mostrar' });

        expect(campo).toHaveAttribute('type', 'password');
        // aria-pressed: el lector de pantalla dice "botón Mostrar, presionado / no presionado".
        expect(mostrar).toHaveAttribute('aria-pressed', 'false');

        await user.click(mostrar);
        expect(campo).toHaveAttribute('type', 'text');
        expect(mostrar).toHaveAttribute('aria-pressed', 'true');

        await user.click(mostrar);
        expect(campo).toHaveAttribute('type', 'password');
    });

    it('el botón no envía el formulario', async () => {
        let enviado = false;
        render(
            <form
                onSubmit={(evento) => {
                    evento.preventDefault();
                    enviado = true;
                }}
            >
                <CampoContrasena etiqueta="Contraseña" />
            </form>,
        );
        await userEvent.setup().click(screen.getByRole('button', { name: 'Mostrar' }));
        expect(enviado).toBe(false);
    });
});
