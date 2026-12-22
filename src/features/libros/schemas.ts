import { z } from 'zod';

// Reglas de api-guia-frontend.md (9.3). La API valida siempre de nuevo.

const reglaStock = z
    .number({ error: 'Escribe un número.' })
    .int({ error: 'Usa un número entero.' })
    .min(0, { error: 'No puede ser negativo.' });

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
