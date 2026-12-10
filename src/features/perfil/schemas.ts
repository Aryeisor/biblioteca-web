import { z } from 'zod';
import { reglaEmail, reglaNombre, reglaPasswordNueva } from '@/shared/forms/reglas';

export const esquemaDatos = z.object({ nombre: reglaNombre, email: reglaEmail });
export type DatosPerfil = z.infer<typeof esquemaDatos>;

export const esquemaPassword = z
    .object({
        passwordActual: z.string().refine((v) => v.trim().length > 0, {
            error: 'Escribe tu contraseña actual.',
        }),
        passwordNueva: reglaPasswordNueva,
        // La confirmación solo existe en el frontend: no se envía a la API.
        confirmacion: z.string(),
    })
    .refine((datos) => datos.passwordNueva === datos.confirmacion, {
        error: 'Las contraseñas no coinciden.',
        path: ['confirmacion'],
    })
    .refine((datos) => datos.passwordNueva !== datos.passwordActual, {
        error: 'La contraseña nueva debe ser distinta de la actual.',
        path: ['passwordNueva'],
    });
export type DatosPassword = z.infer<typeof esquemaPassword>;
