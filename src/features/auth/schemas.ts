import { z } from 'zod';
import { reglaEmail, reglaNombre, reglaPasswordNueva } from '@/shared/forms/reglas';

// Reproducen las reglas del contrato (api-guia-frontend.md, 9.1). Es ayuda para la persona:
// la API valida siempre de nuevo.

export const esquemaLogin = z.object({
    email: z.string().trim().min(1, { error: 'Escribe tu correo.' }),
    password: z.string().min(1, { error: 'Escribe tu contraseña.' }),
});

export type DatosLogin = z.infer<typeof esquemaLogin>;

export const esquemaRegistro = z.object({
    nombre: reglaNombre,
    email: reglaEmail,
    password: reglaPasswordNueva,
});

export type DatosRegistro = z.infer<typeof esquemaRegistro>;
