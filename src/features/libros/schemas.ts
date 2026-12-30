import { z } from 'zod';

// Reglas de api-guia-frontend.md (9.3). La API valida siempre de nuevo.

const reglaStock = z
    .number({ error: 'Escribe un número.' })
    .int({ error: 'Usa un número entero.' })
    .min(0, { error: 'No puede ser negativo.' })
    // El tope de la API (INT de PostgreSQL). Lo supera, por ejemplo, un ISBN escaneado en este campo.
    .max(2_147_483_647, { error: 'Ese número es demasiado grande.' });

export const esquemaLibro = z.object({
    titulo: z
        .string()
        .trim()
        .min(1, { error: 'Escribe el título.' })
        .max(200, { error: 'Usa máximo 200 caracteres.' }),
    isbn: z.string().trim().max(20, { error: 'Usa máximo 20 caracteres.' }),
    autorId: z.number({ error: 'Elige un autor.' }).int().min(1, { error: 'Elige un autor.' }),
    stock: reglaStock,
    descripcion: z.string().trim().max(2000, { error: 'Usa máximo 2000 caracteres.' }),
    generoIds: z.array(z.number().int().min(1)).max(10, { error: 'Elige máximo 10 géneros.' }),
});
export type DatosLibro = z.infer<typeof esquemaLibro>;

export const esquemaStock = z.object({ stock: reglaStock });
export type DatosStock = z.infer<typeof esquemaStock>;

export const TIPOS_PORTADA = ['image/jpeg', 'image/png', 'image/webp'];
const MB_PORTADA = 5;
const ANCHO_PORTADA = 300;
const ALTO_PORTADA = 450;
export const AYUDA_PORTADA = `JPEG, PNG o WebP, de ${ANCHO_PORTADA} × ${ALTO_PORTADA} px como mínimo y ${MB_PORTADA} MB como máximo. Se recorta por el centro.`;

/** Lo que se sabe del archivo sin abrirlo. El tipo sale de la extensión: puede mentir. */
export const esquemaArchivoPortada = z
    .file()
    .mime(TIPOS_PORTADA, { error: 'Usa una imagen JPEG, PNG o WebP.' })
    .max(MB_PORTADA * 1024 * 1024, {
        error: `La imagen pesa más de ${MB_PORTADA} MB. Elige una más ligera.`,
    });

/** Lo que solo se sabe al abrirla. Devuelve el motivo del rechazo, o null si sirve. */
export function revisarMedidasPortada(ancho: number, alto: number): string | null {
    return ancho < ANCHO_PORTADA || alto < ALTO_PORTADA
        ? `La imagen mide ${ancho} × ${alto} px. Necesita al menos ${ANCHO_PORTADA} × ${ALTO_PORTADA}.`
        : null;
}
