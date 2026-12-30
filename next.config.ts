import type { NextConfig } from 'next';
import { env } from './src/config/env';

const esDesarrollo = process.env.NODE_ENV === 'development';
const origenApi = new URL(env.NEXT_PUBLIC_API_URL).origin;
// Las portadas las sirve la API, salvo que vivan en otro sitio (S3 o un CDN).
const origenArchivos = new URL(env.NEXT_PUBLIC_ARCHIVOS_URL ?? origenApi).origin;

/**
 * Content Security Policy (seguridad-frontend.md, sección 3). Le dice al navegador de dónde puede
 * cargar cada cosa: si un atacante logra inyectar HTML (XSS), su <script src="https://malo.com">
 * no se ejecuta y su fetch() hacia otro dominio no sale.
 *
 * Sin nonce A PROPÓSITO: un nonce obliga a renderizar cada página en el momento, y eso es
 * incompatible con el prerenderizado parcial de cacheComponents. El costo es 'unsafe-inline' en
 * script-src (Next y el script del tema escriben <script> en línea). Lo que SÍ queda bloqueado:
 * scripts de otros dominios, eval en producción, plugins, <base> ajeno, enviar formularios a otro
 * sitio, meter esta app en un iframe y conectarse a cualquier servidor que no sea la API.
 */
const politica = [
    "default-src 'self'",
    // 'unsafe-eval' solo en desarrollo: React lo usa para reconstruir los errores del servidor.
    `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' blob: data: ${origenArchivos}`, // blob: y data: más las portadas
    "font-src 'self'", // next/font descarga las fuentes en el build y las sirve desde aquí
    `connect-src 'self' ${origenApi}`, // fetch solo a esta app y a biblioteca-API
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'", // nadie puede meter la app en un iframe (clickjacking)
    // Solo si la API va por HTTPS: en local (http://localhost:3000) convertiría las peticiones a
    // https:// y la app dejaría de hablar con la API.
    ...(origenApi.startsWith('https://') ? ['upgrade-insecure-requests'] : []),
].join('; ');

const cabecerasDeSeguridad = [
    { key: 'Content-Security-Policy', value: politica },
    // El navegador no "adivina" el tipo de un archivo: un .txt no se ejecuta como script.
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    // A otros sitios solo les llega el dominio, nunca la ruta (que puede llevar ?q= o ?volverA=).
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    // La app no usa cámara, micrófono ni ubicación: se apagan para cualquier script.
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
    // Una ventana abierta desde otro sitio no puede controlar esta (window.opener).
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    // Respaldo de frame-ancestors para navegadores viejos.
    { key: 'X-Frame-Options', value: 'DENY' },
    // Strict-Transport-Security va en el proxy HTTPS del despliegue, no aquí (en local no hay HTTPS).
];

const nextConfig: NextConfig = {
    cacheComponents: true,
    partialPrefetching: true,
    // No anunciar "X-Powered-By: Next.js": no le regala al atacante qué buscar.
    poweredByHeader: false,
    // La sesión pasa por aquí para que su cookie sea de este sitio (shared/api/nucleo.ts). El resto de
    // la API se llama directo: reenviarlo todo gastaría el plan de hosting sin ganar nada.
    async rewrites() {
        return [{ source: '/auth/:ruta*', destination: `${env.NEXT_PUBLIC_API_URL}/auth/:ruta*` }];
    },
    async headers() {
        return [{ source: '/:ruta*', headers: cabecerasDeSeguridad }];
    },
    turbopack: {
        rules: {
            '*.css': {
                loaders: ['@tailwindcss/turbopack'],
                as: '*.css',
            },
        },
    },
};

export default nextConfig;
