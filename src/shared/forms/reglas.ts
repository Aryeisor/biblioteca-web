import { z } from 'zod';

// Reglas del contrato de la API (api-guia-frontend.md, 9.1), compartidas por registro, perfil y
// cambio de contraseña. Son ayuda para la persona: la API valida siempre de nuevo.

const bytes = (texto: string) => new TextEncoder().encode(texto).length;

export const reglaNombre = z
    .string()
    .trim()
    .min(1, { error: 'Escribe tu nombre.' })
    .max(100, { error: 'Usa máximo 100 caracteres.' });

export const reglaEmail = z
    .string()
    .trim()
    .min(1, { error: 'Escribe tu correo.' })
    .max(150, { error: 'Usa máximo 150 caracteres.' })
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
        error: 'Escribe un correo válido, por ejemplo ana@correo.com.',
    });

/** Contraseña nueva: mínimo 8 caracteres reales (un emoji cuenta 1) y máximo 72 bytes (bcrypt). */
export const reglaPasswordNueva = z
    .string()
    .refine((valor) => valor.trim().length > 0, {
        error: 'La contraseña no puede ser solo espacios.',
    })
    .refine((valor) => [...valor].length >= 8, { error: 'Usa al menos 8 caracteres.' })
    .refine((valor) => bytes(valor) <= 72, {
        error: 'La contraseña es demasiado larga. Las tildes y los emojis ocupan más espacio.',
    });
