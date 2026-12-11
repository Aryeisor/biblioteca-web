// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '@/shared/api/errores';
import { guardarCorreoRegistrado } from '../registro-pendiente';
import { FormularioLogin } from './formulario-login';

// Se simulan los dos límites del componente: la navegación de Next y la sesión (que llama a la API).
// Todo lo demás (React Hook Form, Zod, los campos, el botón) es código real.
const simulado = vi.hoisted(() => ({
    entrar: vi.fn(),
    replace: vi.fn(),
    parametros: new URLSearchParams(),
}));

vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace: simulado.replace }),
    useSearchParams: () => simulado.parametros,
}));

vi.mock('@/shared/auth/sesion', () => ({
    useSesion: () => ({ entrar: simulado.entrar }),
}));

beforeEach(() => {
    simulado.parametros = new URLSearchParams();
    sessionStorage.clear();
});

async function llenarYEnviar(email = 'ana@correo.com', password = 'secreta123') {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Correo'), email);
    await user.type(screen.getByLabelText('Contraseña'), password);
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    return user;
}

describe('FormularioLogin', () => {
    it('vacío: muestra qué falta y no llama a la API', async () => {
        render(<FormularioLogin />);
        await userEvent.setup().click(screen.getByRole('button', { name: 'Iniciar sesión' }));

        expect(await screen.findByText('Escribe tu correo.')).toBeInTheDocument();
        expect(screen.getByText('Escribe tu contraseña.')).toBeInTheDocument();
        // El error queda enlazado al campo: el lector de pantalla lo lee al enfocarlo.
        expect(screen.getByLabelText('Correo')).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByLabelText('Correo')).toHaveAccessibleDescription('Escribe tu correo.');
        expect(simulado.entrar).not.toHaveBeenCalled();
    });

    it('correcto: entra y va al inicio', async () => {
        simulado.entrar.mockResolvedValue(undefined);
        render(<FormularioLogin />);
        await llenarYEnviar();

        await waitFor(() => expect(simulado.replace).toHaveBeenCalledWith('/'));
        expect(simulado.entrar).toHaveBeenCalledWith({
            email: 'ana@correo.com',
            password: 'secreta123',
        });
    });

    it('vuelve a la página que pidió el login (?volverA=)', async () => {
        simulado.parametros = new URLSearchParams('volverA=/mis-prestamos');
        simulado.entrar.mockResolvedValue(undefined);
        render(<FormularioLogin />);
        await llenarYEnviar();

        await waitFor(() => expect(simulado.replace).toHaveBeenCalledWith('/mis-prestamos'));
    });

    it('seguridad: ignora un ?volverA= hacia otro sitio', async () => {
        simulado.parametros = new URLSearchParams('volverA=//malicioso.com');
        simulado.entrar.mockResolvedValue(undefined);
        render(<FormularioLogin />);
        await llenarYEnviar();

        await waitFor(() => expect(simulado.replace).toHaveBeenCalledWith('/'));
    });

    it('seguridad: un 401 no dice si el correo existe', async () => {
        simulado.entrar.mockRejectedValue(new ErrorApi('Credenciales inválidas', { status: 401 }));
        render(<FormularioLogin />);
        await llenarYEnviar();

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'El correo o la contraseña no coinciden.',
        );
        // Ningún campo queda marcado: marcar uno revelaría cuál de los dos falló.
        expect(screen.getByLabelText('Correo')).not.toHaveAttribute('aria-invalid');
        expect(screen.getByLabelText('Contraseña')).not.toHaveAttribute('aria-invalid');
        expect(simulado.replace).not.toHaveBeenCalled();
    });

    it('un 400 de la API pinta el error junto a su campo', async () => {
        simulado.entrar.mockRejectedValue(
            new ErrorApi('Datos inválidos', {
                status: 400,
                code: 'VALIDACION_FALLIDA',
                errores: [{ campo: 'email', mensaje: 'El correo no es válido.' }],
            }),
        );
        render(<FormularioLogin />);
        await llenarYEnviar();

        expect(await screen.findByText('El correo no es válido.')).toBeInTheDocument();
        expect(screen.getByLabelText('Correo')).toHaveAttribute('aria-invalid', 'true');
    });

    it('un 429 dice cuánto esperar', async () => {
        simulado.entrar.mockRejectedValue(
            new ErrorApi('Too many', {
                status: 429,
                code: 'DEMASIADOS_INTENTOS',
                reintentarEn: 120,
            }),
        );
        render(<FormularioLogin />);
        await llenarYEnviar();

        expect(await screen.findByRole('alert')).toHaveTextContent('Espera 2 min');
    });

    it('no envía dos veces si la persona hace doble clic', async () => {
        // La promesa no se resuelve: el formulario queda "enviando".
        simulado.entrar.mockReturnValue(new Promise(() => {}));
        render(<FormularioLogin />);
        const user = await llenarYEnviar();

        const boton = await screen.findByRole('button', { name: 'Iniciando sesión…' });
        expect(boton).toHaveAttribute('aria-busy', 'true');
        await user.click(boton);
        await user.click(boton);
        expect(simulado.entrar).toHaveBeenCalledTimes(1);
    });

    it('al venir del registro: avisa y trae el correo escrito', async () => {
        guardarCorreoRegistrado('nueva@correo.com');
        render(<FormularioLogin />);

        expect(await screen.findByRole('status')).toHaveTextContent(
            'Cuenta creada. Ya puedes iniciar sesión.',
        );
        expect(screen.getByLabelText('Correo')).toHaveValue('nueva@correo.com');
        // Se lee una sola vez: si recarga, el aviso no vuelve a salir.
        expect(sessionStorage.length).toBe(0);
    });
});
