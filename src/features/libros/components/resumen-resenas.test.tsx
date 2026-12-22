// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResumenResenas } from './resumen-resenas';

describe('ResumenResenas', () => {
    it('sin reseñas lo dice y no muestra promedio ni filas', () => {
        render(
            <ResumenResenas
                resumen={{
                    total: 0,
                    promedio: null,
                    distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
                }}
            />,
        );
        expect(screen.getByText('Aún no hay reseñas.')).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('con reseñas muestra promedio, total y cinco filas', () => {
        render(
            <ResumenResenas
                resumen={{
                    total: 4,
                    promedio: 4.25,
                    distribucion: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 2 },
                }}
            />,
        );
        expect(screen.getByText(/de 5 · 4 reseñas/)).toBeInTheDocument();
        const filas = screen.getAllByRole('listitem');
        expect(filas).toHaveLength(5);
        expect(within(filas[0]!).getByText('5 estrellas')).toBeInTheDocument();
        expect(within(filas[4]!).getByText('1 estrella')).toBeInTheDocument();
    });

    it('con una sola reseña el lector de pantalla oye "1 reseña", no "1 reseñas"', () => {
        render(
            <ResumenResenas
                resumen={{
                    total: 1,
                    promedio: 5,
                    distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
                }}
            />,
        );
        const fila = screen.getAllByRole('listitem')[0]!;
        expect(fila).toHaveTextContent('1 reseña');
        expect(fila).not.toHaveTextContent('1 reseñas');
    });
});
