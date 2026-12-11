// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Aviso } from './aviso';

// Accesibilidad: el error se anuncia de inmediato (alert); el resto, sin interrumpir (status).
describe('Aviso', () => {
    it('el error usa role="alert"', () => {
        render(<Aviso tipo="error">No se pudo prestar.</Aviso>);
        expect(screen.getByRole('alert')).toHaveTextContent('No se pudo prestar.');
    });

    it.each(['advertencia', 'info', 'exito'] as const)('%s usa role="status"', (tipo) => {
        render(<Aviso tipo={tipo}>Mensaje</Aviso>);
        expect(screen.getByRole('status')).toHaveTextContent('Mensaje');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('el icono es decorativo: el lector de pantalla solo lee el texto', () => {
        render(<Aviso tipo="advertencia">Llegaste al límite.</Aviso>);
        expect(screen.getByRole('status').querySelector('svg')).toHaveAttribute(
            'aria-hidden',
            'true',
        );
    });
});
