// Primero: configura Zod antes de cualquier validación (ver zod.ts).
import './zod';
import { z } from 'zod';

// Variables de entorno validadas al arrancar: si falta o está mal una, la app falla de inmediato
// y con un mensaje claro, en lugar de romperse más tarde con un error confuso.
const esquema = z.object({
    NEXT_PUBLIC_API_URL: z
        .url({ error: 'debe ser una URL válida, por ejemplo http://localhost:3000' })
        .refine((valor) => new URL(valor).hostname !== '127.0.0.1', {
            error: 'usa "localhost" y no "127.0.0.1": en local, la web y la API usan siempre el mismo nombre',
        })
        .transform((valor) => valor.replace(/\/+$/, '')),
    // Solo si las portadas no las sirve la API (S3 o un CDN): la CSP permite imágenes de ese origen.
    // Vacía cuenta como ausente: es lo que deja un "NEXT_PUBLIC_ARCHIVOS_URL=" sin valor.
    NEXT_PUBLIC_ARCHIVOS_URL: z.preprocess(
        (valor) => valor || undefined,
        z
            .url({
                protocol: /^https?$/,
                error: 'debe ser una URL válida, por ejemplo https://portadas.ejemplo.com',
            })
            .optional(),
    ),
    // Dónde vive esta app: con ella se arman los enlaces de la vista previa al compartir. Solo se puede
    // omitir en local: si la API va por HTTPS la app está publicada, y sus enlaces dirían "localhost".
    NEXT_PUBLIC_SITIO_URL: z.preprocess(
        (valor) =>
            valor ||
            (process.env.NEXT_PUBLIC_API_URL?.startsWith('https://')
                ? undefined
                : 'http://localhost:3001'),
        z.url({
            protocol: /^https?$/,
            error: 'debe ser la dirección pública de esta app, por ejemplo https://biblioteca.ejemplo.com',
        }),
    ),
});

// Next solo sustituye las variables NEXT_PUBLIC_ cuando se escriben completas
// (process.env.NEXT_PUBLIC_X), por eso se leen una a una y no con `process.env` entero.
const resultado = esquema.safeParse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_ARCHIVOS_URL: process.env.NEXT_PUBLIC_ARCHIVOS_URL,
    NEXT_PUBLIC_SITIO_URL: process.env.NEXT_PUBLIC_SITIO_URL,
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
