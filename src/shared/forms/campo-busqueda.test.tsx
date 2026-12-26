// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CampoBusqueda } from './campo-busqueda';

// El reloj es falso: el test controla cuándo pasan los 300 ms, sin esperar de verdad.
// Solo se falsea setTimeout (lo que usa la espera del componente). Si se falsea todo, también
// se congela setImmediate, que React usa para programar sus renders, y el test se cuelga.
beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    // Testing Library solo avanza un reloj falso si existe `jest`: sin esto, user.type no termina.
    vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime.bind(vi) });
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

function preparar(valor = '') {
    const alBuscar = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const vista = render(
        <CampoBusqueda
            id="q"
            etiqueta="Buscar"
            placeholder="Título o autor"
            valor={valor}
            alBuscar={alBuscar}
        />,
    );
    return { alBuscar, user, vista, campo: screen.getByLabelText('Buscar') };
}

describe('CampoBusqueda', () => {
    it('espera a que la persona deje de escribir: una sola búsqueda, no una por letra', async () => {
        const { alBuscar, user, campo } = preparar();
        await user.type(campo, 'borges');
        expect(alBuscar).not.toHaveBeenCalled();

        act(() => vi.advanceTimersByTime(300));
        expect(alBuscar).toHaveBeenCalledTimes(1);
        expect(alBuscar).toHaveBeenCalledWith('borges');
    });

    it('Enter busca de inmediato, sin esperar', async () => {
        const { alBuscar, user, campo } = preparar();
        await user.type(campo, 'cortázar{Enter}');
        expect(alBuscar).toHaveBeenCalledWith('cortázar');

        // Y no vuelve a buscar lo mismo cuando se cumple la espera.
        act(() => vi.advanceTimersByTime(300));
        expect(alBuscar).toHaveBeenCalledTimes(1);
    });

    it('quita los espacios y no busca si solo se agregaron espacios', async () => {
        const { alBuscar, user, campo } = preparar('rulfo');
        await user.type(campo, '   ');
        act(() => vi.advanceTimersByTime(300));
        expect(alBuscar).not.toHaveBeenCalled();
    });

    it('se puede enlazar a un mensaje de error', () => {
        render(
            <>
                <CampoBusqueda
                    id="q"
                    etiqueta="Buscar"
                    placeholder=""
                    valor=""
                    alBuscar={vi.fn()}
                    aria-invalid
                    aria-describedby="error"
                />
                <p id="error">Elige un autor.</p>
            </>,
        );
        expect(screen.getByLabelText('Buscar')).toBeInvalid();
        expect(screen.getByLabelText('Buscar')).toHaveAccessibleDescription('Elige un autor.');
    });

    it('si la URL cambia desde fuera ("Limpiar filtros"), el texto se actualiza', () => {
        const { alBuscar, vista, campo } = preparar('rulfo');
        expect(campo).toHaveValue('rulfo');

        vista.rerender(
            <CampoBusqueda
                id="q"
                etiqueta="Buscar"
                placeholder="Título o autor"
                valor=""
                alBuscar={alBuscar}
            />,
        );
        expect(campo).toHaveValue('');
        act(() => vi.advanceTimersByTime(300));
        expect(alBuscar).not.toHaveBeenCalled();
    });
});
