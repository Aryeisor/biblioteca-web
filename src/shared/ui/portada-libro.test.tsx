// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PortadaLibro } from './portada-libro';

const PORTADA = { mini: 'http://api.test/a-300.webp', grande: 'http://api.test/a-600.webp' };
const OTRA = { mini: 'http://api.test/b-300.webp', grande: 'http://api.test/b-600.webp' };

// La portada es decorativa (oculta para lectores de pantalla): no hay rol por el que buscarla.
const imagen = (contenedor: HTMLElement) => contenedor.querySelector('img');

afterEach(() => vi.restoreAllMocks());

describe('PortadaLibro', () => {
    it('sin portada muestra la inicial del título', () => {
        const { container } = render(<PortadaLibro id={1} titulo="  élite" portada={null} />);
        expect(screen.getByText('É')).toBeInTheDocument();
        expect(imagen(container)).toBeNull();
    });

    it('en las listas pide la pequeña, y solo al acercarse', () => {
        const { container } = render(<PortadaLibro id={1} titulo="Rayuela" portada={PORTADA} />);
        expect(imagen(container)).toHaveAttribute('src', PORTADA.mini);
        expect(imagen(container)).toHaveAttribute('loading', 'lazy');
        // Debajo sigue la inicial: es lo que se ve mientras llega la imagen.
        expect(screen.getByText('R')).toBeInTheDocument();
    });

    it('en el detalle pide la grande enseguida', () => {
        const { container } = render(
            <PortadaLibro id={1} titulo="Rayuela" portada={PORTADA} grande />,
        );
        expect(imagen(container)).toHaveAttribute('src', PORTADA.grande);
        expect(imagen(container)).toHaveAttribute('loading', 'eager');
    });

    it('es decorativa: el lector de pantalla no la anuncia', () => {
        render(<PortadaLibro id={1} titulo="Rayuela" portada={PORTADA} />);
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });

    it('si la imagen falla queda la inicial, y una portada nueva se vuelve a intentar', () => {
        const { container, rerender } = render(
            <PortadaLibro id={1} titulo="Rayuela" portada={PORTADA} />,
        );
        fireEvent.error(imagen(container)!);
        expect(imagen(container)).toBeNull();
        expect(screen.getByText('R')).toBeInTheDocument();

        rerender(<PortadaLibro id={1} titulo="Rayuela" portada={OTRA} />);
        expect(imagen(container)).toHaveAttribute('src', OTRA.mini);
    });

    it('detecta la que falló antes de que React cargara, sin evento de error', () => {
        vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
        vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0);
        const { container } = render(<PortadaLibro id={1} titulo="Rayuela" portada={PORTADA} />);
        expect(imagen(container)).toBeNull();
        expect(screen.getByText('R')).toBeInTheDocument();
    });
});
