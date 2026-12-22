// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { EntradaAuditoria } from '@/shared/api/tipos';
import { DescripcionEvento } from './descripcion-evento';

const NOMBRES: Record<number, string> = { 1: 'Ana', 2: 'Lorena' };

/** Como la API: el nombre llega solo si la cuenta existe. Un id fuera del mapa es una cuenta eliminada. */
function nombreDe(id: number | null): string | null {
    return id === null ? null : (NOMBRES[id] ?? null);
}

function evento(
    parcial: Partial<EntradaAuditoria> & Pick<EntradaAuditoria, 'accion'>,
): EntradaAuditoria {
    const base = {
        id: 1,
        creado_en: '2026-12-11T13:43:00Z',
        actor_id: 1,
        objetivo_id: 1,
        ip: null,
        request_id: null,
        detalle: {},
        ...parcial,
    };
    return {
        ...base,
        actor_nombre: nombreDe(base.actor_id),
        objetivo_nombre: nombreDe(base.objetivo_id),
    };
}

/** Texto que leería una persona. */
function texto(e: EntradaAuditoria): string {
    const { container } = render(
        <p>
            <DescripcionEvento evento={e} />
        </p>,
    );
    return container.textContent ?? '';
}

describe('DescripcionEvento', () => {
    it('cuenta un cambio de rol en palabras', () => {
        expect(
            texto(
                evento({
                    accion: 'rol_cambiado',
                    objetivo_id: 2,
                    detalle: { de: 'lector', a: 'bibliotecario' },
                }),
            ),
        ).toBe('Ana cambió el rol de Lorena de Lector a Bibliotecario.');
    });

    it('no se rompe si el detalle trae un rol desconocido o le falta un dato', () => {
        expect(
            texto(
                evento({ accion: 'rol_cambiado', objetivo_id: 2, detalle: { a: 'superusuario' } }),
            ),
        ).toBe('Ana cambió el rol de Lorena de ¿? a superusuario.');
    });

    it('distingue el motivo de un login fallido', () => {
        expect(
            texto(
                evento({
                    accion: 'login_fallido',
                    actor_id: null,
                    objetivo_id: null,
                    detalle: { motivo: 'usuario_inexistente' },
                }),
            ),
        ).toBe('Inicio de sesión fallido: el correo no está registrado.');
        expect(
            texto(
                evento({
                    accion: 'login_fallido',
                    actor_id: null,
                    objetivo_id: 2,
                    detalle: { motivo: 'password_incorrecta' },
                }),
            ),
        ).toBe('Inicio de sesión fallido en la cuenta de Lorena: contraseña incorrecta.');
    });

    it('menciona las sesiones cerradas al cambiar la contraseña solo si hubo', () => {
        expect(
            texto(evento({ accion: 'password_cambiada', detalle: { sesiones_cerradas: 2 } })),
        ).toBe('Ana cambió su contraseña y se cerraron 2 sesiones.');
        expect(
            texto(evento({ accion: 'password_cambiada', detalle: { sesiones_cerradas: 0 } })),
        ).toBe('Ana cambió su contraseña.');
    });

    it('cuenta la moderación de una reseña con su libro', () => {
        expect(
            texto(
                evento({
                    accion: 'resena_eliminada',
                    objetivo_id: 2,
                    detalle: { resenaId: 7, libroId: 3 },
                }),
            ),
        ).toBe('Ana eliminó una reseña de Lorena (libro #3).');
    });

    it('distingue quién eliminó la cuenta', () => {
        expect(
            texto(evento({ accion: 'usuario_eliminado', detalle: { autoeliminado: true } })),
        ).toBe('Ana eliminó su cuenta.');
        expect(
            texto(
                evento({
                    accion: 'usuario_eliminado',
                    objetivo_id: 2,
                    detalle: { autoeliminado: false },
                }),
            ),
        ).toBe('Ana eliminó la cuenta de Lorena.');
    });

    it('muestra la cuenta eliminada con su id cuando la API ya no tiene el nombre', () => {
        expect(texto(evento({ accion: 'logout', actor_id: 9 }))).toBe(
            'una cuenta eliminada (#9) cerró sesión.',
        );
    });

    it('no repite «cuenta eliminada» al contar la eliminación de una cuenta', () => {
        expect(
            texto(
                evento({
                    accion: 'usuario_eliminado',
                    objetivo_id: 9,
                    detalle: { autoeliminado: false },
                }),
            ),
        ).toBe('Ana eliminó la cuenta #9.');
        expect(
            texto(
                evento({
                    accion: 'usuario_eliminado',
                    actor_id: 9,
                    objetivo_id: 9,
                    detalle: { autoeliminado: true },
                }),
            ),
        ).toBe('La cuenta #9 se eliminó a sí misma.');
    });
});
