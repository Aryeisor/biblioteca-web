import { z } from 'zod';

// Mismo límite que la API, que valida siempre de nuevo.
export const esquemaGenero = z.object({
    nombre: z
        .string()
        .trim()
        .min(1, { error: 'Escribe el nombre del género.' })
        .max(50, { error: 'Usa máximo 50 caracteres.' }),
});
export type DatosGenero = z.infer<typeof esquemaGenero>;
