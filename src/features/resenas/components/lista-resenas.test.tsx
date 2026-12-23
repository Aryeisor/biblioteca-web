// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ListaResenas } from './lista-resenas';

const resena = {
    id: 1,
    libro_id: 1,
    autor_nombre: 'Lorena',
    puntuacion: 4,
    texto: '<b>No soy HTML</b>',
    creado_en: '2026-12-01T15:00:00.000Z',
    actualizado_en: '2026-12-01T15:00:00.000Z',
};

describe('ListaResenas', () => {
    it('muestra autor, puntuación y el texto tal cual, sin interpretarlo', () => {
        render(<ListaResenas resenas={[resena]} />);

        expect(screen.getByRole('heading', { level: 3, name: 'Lorena' })).toBeInTheDocument();
        expect(screen.getByText(/4 de 5/)).toBeInTheDocument();
        expect(screen.getByText('<b>No soy HTML</b>')).toBeInTheDocument();
        expect(screen.getByText('1 de diciembre de 2026')).toBeInTheDocument();
    });

    it('sin texto no pinta párrafo de texto', () => {
        render(<ListaResenas resenas={[{ ...resena, texto: null }]} />);

        expect(screen.getByRole('heading', { name: 'Lorena' })).toBeInTheDocument();
        expect(screen.queryByText('<b>No soy HTML</b>')).not.toBeInTheDocument();
    });

    it('una fila por reseña', () => {
        render(<ListaResenas resenas={[resena, { ...resena, id: 2, autor_nombre: 'Pedro' }]} />);

        expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('pinta las acciones de cada reseña dentro de su tarjeta', () => {
        render(
            <ListaResenas
                resenas={[resena, { ...resena, id: 2, autor_nombre: 'Pedro' }]}
                acciones={(r) => <button>Borrar a {r.autor_nombre}</button>}
            />,
        );

        expect(screen.getByRole('button', { name: 'Borrar a Lorena' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Borrar a Pedro' })).toBeInTheDocument();
    });
});
