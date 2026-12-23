// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MarcaTuResena } from './marca-tu-resena';

const sesion = vi.fn();
const miResena = vi.fn();
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));
vi.mock('../queries', () => ({ useMiResena: () => miResena() }));

describe('MarcaTuResena', () => {
    it('marca solo la tarjeta que es mía', () => {
        sesion.mockReturnValue({ estado: 'autenticado', usuario: { id: 5 } });
        miResena.mockReturnValue({ data: { id: 9 } });
        const { rerender } = render(<MarcaTuResena libroId={1} resenaId={9} />);
        expect(screen.getByText('Tu reseña')).toBeInTheDocument();

        rerender(<MarcaTuResena libroId={1} resenaId={10} />);
        expect(screen.queryByText('Tu reseña')).not.toBeInTheDocument();
    });

    it('anónimo no muestra nada', () => {
        sesion.mockReturnValue({ estado: 'anonimo' });
        miResena.mockReturnValue({ data: undefined });
        render(<MarcaTuResena libroId={1} resenaId={9} />);
        expect(screen.queryByText('Tu reseña')).not.toBeInTheDocument();
    });
});
