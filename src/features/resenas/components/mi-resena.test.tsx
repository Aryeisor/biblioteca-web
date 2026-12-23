// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MiResena } from './mi-resena';

const sesion = vi.fn();
const miResena = vi.fn();
const haTenido = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));
vi.mock('../queries', () => ({
    useMiResena: () => miResena(),
    useHaTenido: () => haTenido(),
    useGuardarResena: () => ({ mutateAsync: vi.fn() }),
    useEliminarResena: () => ({ mutateAsync: vi.fn() }),
}));

const autenticado = { estado: 'autenticado', usuario: { id: 5 } };
const propia = {
    id: 9,
    libro_id: 1,
    usuario_id: 5,
    autor_nombre: 'Yo',
    puntuacion: 4,
    texto: null,
    creado_en: '2026-12-01T15:00:00.000Z',
    actualizado_en: '2026-12-01T15:00:00.000Z',
};

beforeEach(() => {
    sesion.mockReturnValue(autenticado);
    miResena.mockReturnValue({ isPending: false, isError: false, data: null });
    haTenido.mockReturnValue({ isLoading: false, data: true });
});

const dibujar = () => render(<MiResena libroId={1} alCambiar={async () => {}} />);

describe('MiResena', () => {
    it('anónimo: invita a iniciar sesión', () => {
        sesion.mockReturnValue({ estado: 'anonimo' });
        dibujar();
        expect(screen.getByRole('link', { name: 'Inicia sesión' })).toHaveAttribute(
            'href',
            expect.stringContaining('/login?volverA='),
        );
    });

    it('sin préstamo previo explica cuándo podrá reseñar', () => {
        haTenido.mockReturnValue({ isLoading: false, data: false });
        dibujar();
        expect(screen.getByText(/cuando hayas tenido este libro prestado/)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Publicar reseña' })).not.toBeInTheDocument();
    });

    it('con préstamo y sin reseña muestra el formulario vacío', () => {
        dibujar();
        expect(screen.getByRole('heading', { name: 'Escribe tu reseña' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Publicar reseña' })).toBeInTheDocument();
    });

    it('con reseña propia permite editarla y borrarla', () => {
        miResena.mockReturnValue({ isPending: false, isError: false, data: propia });
        dibujar();
        expect(screen.getByRole('heading', { name: 'Tu reseña' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Actualizar reseña' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Borrar mi reseña' })).toBeInTheDocument();
    });

    it('si falla la carga ofrece reintentar', () => {
        miResena.mockReturnValue({
            isPending: false,
            isError: true,
            error: new Error('x'),
            refetch: vi.fn(),
        });
        dibujar();
        expect(screen.getByRole('alert')).toHaveTextContent('No pudimos cargar tu reseña');
        expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
    });
});
