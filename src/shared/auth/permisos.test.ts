import { describe, expect, it } from 'vitest';
import type { Rol } from '@/shared/api/tipos';
import { puede, type Accion } from './permisos';

// Espejo de rbac-matriz-permisos.md: si alguien cambia un permiso por error, este test lo grita.
const MATRIZ: Record<Accion, Record<Rol, boolean>> = {
    pedir_prestamo: { lector: true, bibliotecario: true, admin: true },
    prestar_a_otros: { lector: false, bibliotecario: true, admin: true },
    devolver_prestamo: { lector: false, bibliotecario: true, admin: true },
    ver_todos_los_prestamos: { lector: false, bibliotecario: true, admin: true },
    gestionar_catalogo: { lector: false, bibliotecario: true, admin: true },
    eliminar_del_catalogo: { lector: false, bibliotecario: false, admin: true },
    ver_usuarios: { lector: false, bibliotecario: true, admin: true },
    cambiar_rol: { lector: false, bibliotecario: false, admin: true },
    ver_auditoria: { lector: false, bibliotecario: false, admin: true },
    moderar_resenas: { lector: false, bibliotecario: false, admin: true },
};

describe('puede', () => {
    for (const [accion, porRol] of Object.entries(MATRIZ) as [Accion, Record<Rol, boolean>][]) {
        for (const [rol, esperado] of Object.entries(porRol) as [Rol, boolean][]) {
            it(`${rol} ${esperado ? 'puede' : 'no puede'} ${accion}`, () => {
                expect(puede(rol, accion)).toBe(esperado);
            });
        }
    }

    it('sin sesión no puede nada', () => {
        for (const accion of Object.keys(MATRIZ) as Accion[]) {
            expect(puede(null, accion)).toBe(false);
            expect(puede(undefined, accion)).toBe(false);
        }
    });
});
