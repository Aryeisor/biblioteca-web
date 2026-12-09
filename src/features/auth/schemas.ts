import { z } from 'zod';

// Reproducen las reglas del contrato (api-guia-frontend.md, 9.1). Es ayuda para la persona:
// la API valida siempre de nuevo.

export const esquemaLogin = z.object({
    email: z.string().trim().min(1, { error: 'Escribe tu correo.' }),
    password: z.string().min(1, { error: 'Escribe tu contraseña.' }),
});

export type DatosLogin = z.infer<typeof esquemaLogin>;

const bytes = (texto: string) => new TextEncoder().encode(texto).length;

export const esquemaRegistro = z.object({
    nombre: z
        .string()
        .trim()
        .min(1, { error: 'Escribe tu nombre.' })
        .max(100, { error: 'Usa máximo 100 caracteres.' }),
    email: z
        .string()
        .trim()
        .min(1, { error: 'Escribe tu correo.' })
        .max(150, { error: 'Usa máximo 150 caracteres.' })
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
            error: 'Escribe un correo válido, por ejemplo ana@correo.com.',
        }),
    password: z
        .string()
        .refine((valor) => valor.trim().length > 0, {
            error: 'La contraseña no puede ser solo espacios.',
        })
        .refine((valor) => [...valor].length >= 8, { error: 'Usa al menos 8 caracteres.' })
        .refine((valor) => bytes(valor) <= 72, {
            error: 'La contraseña es demasiado larga. Las tildes y los emojis ocupan más espacio.',
        }),
});

export type DatosRegistro = z.infer<typeof esquemaRegistro>;
