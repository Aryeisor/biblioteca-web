import { describe, expect, it } from 'vitest';
import type { LibroDetalle } from '@/shared/api/tipos';
import { metadatosDeLibro, resumir } from './metadatos';

const LIBRO: LibroDetalle = {
    id: 7,
    titulo: 'Rayuela',
    isbn: null,
    stock: 2,
    autor_id: 1,
    autor: 'Julio Cortázar',
    generos: [],
    portada: null,
    descripcion: 'Una novela\n\nque se lee en varios órdenes.',
    resenas_resumen: {
        total: 0,
        promedio: null,
        distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    },
};

/** Como llega de layout.tsx, ya resuelto por Next. */
const GENERAL = {
    type: 'website' as const,
    title: { absolute: '', template: null },
    url: null,
    siteName: 'Nexo Literario',
    locale: 'es_CO',
    images: [{ url: 'http://localhost:3001/opengraph-image.png', alt: 'El logo' }],
};

describe('resumir', () => {
    it('deja igual un texto corto y une sus líneas', () => {
        expect(resumir('  Uno\n\n dos ')).toBe('Uno dos');
    });

    it('corta entre palabras, sin puntuación antes de «…» y sin pasar del máximo', () => {
        expect(resumir('Había una vez, en un lugar', 16)).toBe('Había una vez…');
        expect(resumir('palabra '.repeat(50)).length).toBeLessThanOrEqual(160);
    });

    it('corta una palabra más larga que el máximo', () => {
        expect(resumir('a'.repeat(20), 10)).toBe(`${'a'.repeat(9)}…`);
    });
});

describe('metadatosDeLibro', () => {
    it('con portada: la muestra, y en X usa la tarjeta pequeña', () => {
        const portada = {
            mini: 'http://api.test/a-300.webp',
            grande: 'http://api.test/a-600.webp',
        };
        const metadatos = metadatosDeLibro({ ...LIBRO, portada }, GENERAL);

        expect(metadatos).toMatchObject({
            title: 'Rayuela',
            description: 'De Julio Cortázar. Una novela que se lee en varios órdenes.',
            openGraph: {
                type: 'book',
                title: 'Rayuela',
                url: '/libros/7',
                siteName: 'Nexo Literario',
                locale: 'es_CO',
                images: { url: portada.grande, alt: 'Portada de «Rayuela»' },
            },
            twitter: { card: 'summary' },
        });
    });

    it('sin portada: conserva la imagen general', () => {
        const metadatos = metadatosDeLibro(LIBRO, GENERAL);
        expect(metadatos.openGraph?.images).toEqual(GENERAL.images);
        expect(metadatos.twitter).toBeUndefined();
    });

    it('sin descripción: queda el autor', () => {
        const metadatos = metadatosDeLibro({ ...LIBRO, descripcion: null }, GENERAL);
        expect(metadatos.description).toBe('De Julio Cortázar.');
        expect(metadatos.openGraph?.description).toBe('De Julio Cortázar.');
    });
});
