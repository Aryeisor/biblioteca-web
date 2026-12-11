// Primero: configura Zod antes de cualquier validación (ver zod.ts).
import './zod';
import { z } from 'zod';

// Variables de entorno validadas al arrancar: si falta o está mal una, la app falla de inmediato
// y con un mensaje claro, en lugar de romperse más tarde con un error confuso.
const esquema = z.object({
    NEXT_PUBLIC_API_URL: z
        .url({ error: 'debe ser una URL válida, por ejemplo http://localhost:3000' })
        .refine((valor) => new URL(valor).hostname !== '127.0.0.1', {
            error: 'usa "localhost" y no "127.0.0.1": la cookie de sesión no viaja entre sitios distintos',
        })
        .transform((valor) => valor.replace(/\/+$/, '')),
});

// Next solo sustituye las variables NEXT_PUBLIC_ cuando se escriben completas
// (process.env.NEXT_PUBLIC_X), por eso se leen una a una y no con `process.env` entero.
const resultado = esquema.safeParse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

if (!resultado.success) {
    const detalle = resultado.error.issues
        .map((problema) => `  - ${problema.path.join('.')}: ${problema.message}`)
        .join('\n');
    throw new Error(
        `Configuración inválida. Revisa .env.local (hay un ejemplo en .env.example):\n${detalle}`,
    );
}

export const env = resultado.data;
