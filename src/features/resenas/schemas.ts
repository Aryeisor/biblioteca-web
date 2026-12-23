import { z } from 'zod';

export const LARGO_MAXIMO = 1000;

export const esquemaResena = z.object({
    // Los radios entregan texto; se convierte a número al enviar.
    puntuacion: z.enum(['1', '2', '3', '4', '5'], { error: 'Elige una puntuación.' }),
    texto: z
        .string()
        .trim()
        .max(LARGO_MAXIMO, { error: `Máximo ${LARGO_MAXIMO} caracteres.` }),
});

export type DatosResena = z.infer<typeof esquemaResena>;
