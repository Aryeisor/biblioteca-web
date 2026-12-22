// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BarraFiltrosCatalogo } from './barra-filtros-catalogo';

vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams('genero=999'),
}));

describe('BarraFiltrosCatalogo', () => {
    it('sin géneros no muestra el filtro de género', () => {
        render(<BarraFiltrosCatalogo generos={[]} />);
        expect(screen.queryByLabelText('Género')).toBeNull();
    });

    it('con géneros lo muestra, y un género inexistente en la URL se ve como "todos"', () => {
        render(<BarraFiltrosCatalogo generos={[{ id: 1, nombre: 'Novela' }]} />);
        expect(screen.getByLabelText('Género').textContent).toBe('Todos los géneros');
    });
});
