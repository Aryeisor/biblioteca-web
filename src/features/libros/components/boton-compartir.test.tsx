// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BotonCompartir } from './boton-compartir';

const ENLACE = `${location.origin}/libros/7`;
const copiar = vi.fn();
const compartir = vi.fn();
let tactil: boolean;

beforeEach(() => {
    vi.resetAllMocks();
    tactil = false;
    vi.stubGlobal('matchMedia', () => ({ matches: tactil }));
});

afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'share');
});

async function pulsar() {
    const usuario = userEvent.setup();
    // Después de setup(): user-event pone su propio portapapeles.
    Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: copiar },
        configurable: true,
    });
    Object.defineProperty(navigator, 'share', { value: compartir, configurable: true });
    render(<BotonCompartir libroId={7} titulo="Rayuela" />);
    await usuario.click(screen.getByRole('button', { name: 'Compartir «Rayuela»' }));
}

describe('BotonCompartir', () => {
    it('en escritorio copia el enlace del libro y lo anuncia', async () => {
        await pulsar();
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Enlace copiado'));
        expect(copiar).toHaveBeenCalledWith(ENLACE);
        expect(compartir).not.toHaveBeenCalled();
    });

    it('en pantallas táctiles abre el menú de compartir y no copia', async () => {
        tactil = true;
        await pulsar();
        expect(compartir).toHaveBeenCalledWith({ title: 'Rayuela', url: ENLACE });
        expect(copiar).not.toHaveBeenCalled();
    });

    it('cerrar el menú de compartir no es un error', async () => {
        tactil = true;
        compartir.mockRejectedValue(new DOMException('x', 'AbortError'));
        await pulsar();
        expect(compartir).toHaveBeenCalledOnce();
        expect(copiar).not.toHaveBeenCalled();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('si el menú falla, copia el enlace', async () => {
        tactil = true;
        compartir.mockRejectedValue(new DOMException('x', 'NotAllowedError'));
        await pulsar();
        await waitFor(() => expect(copiar).toHaveBeenCalledWith(ENLACE));
    });

    it('si no se puede copiar, muestra el enlace para copiarlo a mano', async () => {
        copiar.mockRejectedValue(new DOMException('x', 'NotAllowedError'));
        await pulsar();
        expect(await screen.findByRole('alert')).toHaveTextContent(ENLACE);
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
});
