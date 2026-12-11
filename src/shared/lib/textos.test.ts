import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatearFecha, formatearFechaHora } from './fechas';
import { iniciales } from './iniciales';
import { pluralizar } from './plural';

describe('pluralizar', () => {
    it.each([
        [0, '0 ejemplares'],
        [1, '1 ejemplar'],
        [2, '2 ejemplares'],
    ])('%i → %s', (cantidad, esperado) => {
        expect(pluralizar(cantidad, 'ejemplar', 'ejemplares')).toBe(esperado);
    });
});

describe('iniciales', () => {
    it.each([
        ['Gabriel García Márquez', 'GG'],
        ['Aryeisor', 'A'],
        ['  ana   maría ', 'AM'],
        ['élder', 'É'],
        ['', ''],
    ])('%j → %j', (nombre, esperado) => {
        expect(iniciales(nombre)).toBe(esperado);
    });
});

describe('fechas (zona America/Bogota, fijada en tests/zona-horaria.ts)', () => {
    // Congela "hoy" en el 1 de junio de 2026: el test no cambia de resultado el año que viene.
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-06-01T12:00:00Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('omite el año cuando es el actual', () => {
        expect(formatearFecha('2026-01-29T15:00:00Z')).toBe('29 de enero');
    });

    it('muestra el año cuando no es el actual', () => {
        expect(formatearFecha('2025-01-29T15:00:00Z')).toBe('29 de enero de 2025');
    });

    it('convierte de UTC a la hora local: las 2 a. m. UTC todavía son "ayer" en Bogotá', () => {
        expect(formatearFecha('2026-03-02T02:00:00Z')).toBe('1 de marzo');
    });

    it('incluye la hora en los eventos', () => {
        // Intl separa con espacios especiales (U+202F, U+00A0); se normalizan para comparar.
        expect(formatearFechaHora('2026-12-11T13:43:00Z').replace(/\s/g, ' ')).toBe(
            '11 de dic de 2026, 8:43 a. m.',
        );
    });
});
