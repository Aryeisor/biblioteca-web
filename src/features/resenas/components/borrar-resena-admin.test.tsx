// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { BorrarResenaAdmin } from './borrar-resena-admin';
import { ZonaModeracion } from './zona-moderacion';

const sesion = vi.fn();
const miResena = vi.fn();
const borrar = vi.fn();
const alCambiar = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));
vi.mock('../queries', () => ({
    useMiResena: () => miResena(),
    useModerarResena: () => ({ mutateAsync: borrar }),
}));

const como = (rol: string) => ({ estado: 'autenticado', usuario: { id: 1, rol } });

beforeEach(() => {
    sesion.mockReturnValue(como('admin'));
    miResena.mockReturnValue({ data: null });
    borrar.mockReset().mockResolvedValue(undefined);
    alCambiar.mockReset().mockResolvedValue(undefined);
});

const dibujar = () =>
    render(
        <ZonaModeracion>
            <BorrarResenaAdmin libroId={1} resenaId={9} autor="Lorena" alCambiar={alCambiar} />
        </ZonaModeracion>,
    );

const boton = () => screen.queryByRole('button', { name: 'Borrar reseña de Lorena' });

describe('BorrarResenaAdmin', () => {
    it.each(['lector', 'bibliotecario'])('%s no ve el botón', (rol) => {
        sesion.mockReturnValue(como(rol));
        dibujar();
        expect(boton()).not.toBeInTheDocument();
    });

    it('sin sesión no ve el botón', () => {
        sesion.mockReturnValue({ estado: 'anonimo' });
        dibujar();
        expect(boton()).not.toBeInTheDocument();
    });

    it('no aparece sobre mi propia reseña', () => {
        miResena.mockReturnValue({ data: { id: 9 } });
        dibujar();
        expect(boton()).not.toBeInTheDocument();
    });

    it('no aparece mientras no se sabe cuál es mi reseña', () => {
        miResena.mockReturnValue({ data: undefined });
        dibujar();
        expect(boton()).not.toBeInTheDocument();
    });

    it('confirma antes de borrar, avisa y refresca la lista', async () => {
        dibujar();
        await userEvent.click(boton()!);
        expect(borrar).not.toHaveBeenCalled();

        await userEvent.click(screen.getByRole('button', { name: 'Borrar reseña' }));

        expect(borrar).toHaveBeenCalledWith(9);
        expect(alCambiar).toHaveBeenCalledOnce();
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Borraste la reseña de Lorena.',
        );
    });

    it('si falla, el diálogo queda abierto con el motivo y no avisa', async () => {
        borrar.mockRejectedValue(new ErrorApi('x', { status: 403, code: 'PERMISO_DENEGADO' }));
        dibujar();
        await userEvent.click(boton()!);
        await userEvent.click(screen.getByRole('button', { name: 'Borrar reseña' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('No tienes permiso');
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(alCambiar).not.toHaveBeenCalled();
    });
});
