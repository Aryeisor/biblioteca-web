import { z } from 'zod';

export const esquemaAutor = z.object({
    nombre: z
        .string()
        .trim()
        .min(1, { error: 'Escribe el nombre del autor.' })
        .max(100, { error: 'Usa máximo 100 caracteres.' }),
});
export type DatosAutor = z.infer<typeof esquemaAutor>;
