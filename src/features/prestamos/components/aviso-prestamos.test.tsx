// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { AvisoPrestamos } from './aviso-prestamos';

const sesion = vi.fn();
const api = vi.hoisted(() => ({ listarPrestamos: vi.fn() }));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace: vi.fn() }),
    usePathname: () => '/',
}));
vi.mock('@/shared/auth/sesion', () => ({ useSesion: () => ({ sesion: sesion() }) }));
vi.mock('../api', () => api);

const anio = new Date().getFullYear();
const prestamo = (libro: string, vence: string, vencido = false) => ({
    id: libro.length,
    libro,
    fecha_vencimiento: `${anio}-${vence}T17:00:00.000Z`,
    vencido,
});
const conPrestamos = (...data: ReturnType<typeof prestamo>[]) =>
    api.listarPrestamos.mockResolvedValue({ data });

beforeEach(() => {
    vi.resetAllMocks();
    sesion.mockReturnValue({ estado: 'autenticado', usuario: { id: 5 } });
});

function dibujar() {
    return render(
        <QueryClientProvider
            client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
        >
            <AvisoPrestamos />
        </QueryClientProvider>,
    );
}

const enlace = () => screen.getByRole('link', { name: 'Ver mis préstamos' });

describe('AvisoPrestamos', () => {
    it('sin sesión no muestra nada ni pregunta a la API', () => {
        sesion.mockReturnValue({ estado: 'anonimo' });
        const { container } = dibujar();
        expect(container).toBeEmptyDOMElement();
        expect(api.listarPrestamos).not.toHaveBeenCalled();
    });

    it('pide solo los míos y sin préstamos no ocupa lugar', async () => {
        conPrestamos();
        const { container } = dibujar();
        await waitFor(() =>
            expect(api.listarPrestamos).toHaveBeenCalledWith(
                expect.objectContaining({ activos: 'true', usuarioId: 5 }),
            ),
        );
        await api.listarPrestamos.mock.results[0]?.value;
        expect(container).toBeEmptyDOMElement();
    });

    it('con uno dice cuándo vence', async () => {
        conPrestamos(prestamo('Rayuela', '03-15'));
        dibujar();
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Tienes 1 préstamo. Vence el 15 de marzo: «Rayuela». Ver mis préstamos',
        );
        expect(enlace()).toHaveAttribute('href', '/mis-prestamos');
    });

    it('con varios nombra el que vence antes, sin importar el orden de la API', async () => {
        conPrestamos(
            prestamo('Ficciones', '05-20'),
            prestamo('Rayuela', '03-15'),
            prestamo('El Aleph', '04-01'),
        );
        dibujar();
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Tienes 3 préstamos. El próximo vence el 15 de marzo: «Rayuela».',
        );
    });

    it('con uno vencido solo habla de ese y lleva a los vencidos', async () => {
        conPrestamos(prestamo('Rayuela', '05-20'), prestamo('Ficciones', '03-15', true));
        dibujar();
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Tienes 1 préstamo vencido: «Ficciones». Devuélvelo en la biblioteca.',
        );
        expect(enlace()).toHaveAttribute('href', '/mis-prestamos?estado=vencidos');
    });

    it('con varios vencidos nombra el más antiguo', async () => {
        conPrestamos(prestamo('Rayuela', '03-15', true), prestamo('Ficciones', '02-10', true));
        dibujar();
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Tienes 2 préstamos vencidos. El más antiguo venció el 10 de febrero: «Ficciones». Devuélvelos en la biblioteca.',
        );
    });

    it('si falla lo dice, y Reintentar lo recupera', async () => {
        api.listarPrestamos.mockRejectedValueOnce(new ErrorApi('x', { status: 500 }));
        dibujar();
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'No pudimos cargar tus préstamos.',
        );
        conPrestamos(prestamo('Rayuela', '03-15'));
        await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('status')).toHaveTextContent('«Rayuela»');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
