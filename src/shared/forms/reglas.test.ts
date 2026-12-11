import { describe, expect, it } from 'vitest';
import type { ZodType } from 'zod';
import { reglaEmail, reglaPasswordNueva } from './reglas';

function mensajes(regla: ZodType, valor: unknown): string[] {
    const resultado = regla.safeParse(valor);
    return resultado.success ? [] : resultado.error.issues.map((issue) => issue.message);
}

describe('reglaPasswordNueva', () => {
    it('acepta 8 caracteres', () => {
        expect(reglaPasswordNueva.safeParse('lectura1').success).toBe(true);
    });

    it('rechaza 7 caracteres', () => {
        expect(mensajes(reglaPasswordNueva, 'lectura')).toContain('Usa al menos 8 caracteres.');
    });

    it('rechaza una contraseña de solo espacios', () => {
        expect(mensajes(reglaPasswordNueva, '          ')).toContain(
            'La contraseña no puede ser solo espacios.',
        );
    });

    it('cuenta un emoji como 1 carácter (no como 2 unidades UTF-16)', () => {
        expect(reglaPasswordNueva.safeParse('📚📚📚📚📚📚📚').success).toBe(false); // 7 caracteres
        expect(reglaPasswordNueva.safeParse('📚📚📚📚📚📚📚📚').success).toBe(true); // 8
    });

    it('respeta el límite de 72 bytes de bcrypt, aunque haya menos de 72 caracteres', () => {
        expect(mensajes(reglaPasswordNueva, 'ñ'.repeat(37))).toContain(
            'La contraseña es demasiado larga. Las tildes y los emojis ocupan más espacio.',
        ); // 37 caracteres, 74 bytes
        expect(reglaPasswordNueva.safeParse('a'.repeat(72)).success).toBe(true);
    });
});

describe('reglaEmail', () => {
    it('limpia los espacios y acepta un correo válido', () => {
        expect(reglaEmail.parse('  ana@correo.com ')).toBe('ana@correo.com');
    });

    it.each(['ana', 'ana@', 'ana @correo.com', 'ana@correo'])('rechaza %j', (email) => {
        expect(reglaEmail.safeParse(email).success).toBe(false);
    });
});
