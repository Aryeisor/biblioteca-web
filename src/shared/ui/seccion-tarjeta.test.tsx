// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { SeccionTarjeta } from './seccion-tarjeta';

it('la sección se encuentra por su título', () => {
    render(
        <SeccionTarjeta id="prestamo" titulo="Préstamo">
            <p>1 ejemplar disponible</p>
        </SeccionTarjeta>,
    );
    const seccion = screen.getByRole('region', { name: 'Préstamo' });
    expect(within(seccion).getByText('1 ejemplar disponible')).toBeInTheDocument();
    expect(within(seccion).getByRole('heading', { level: 2 })).toHaveTextContent('Préstamo');
});
