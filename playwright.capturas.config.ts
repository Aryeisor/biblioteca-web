import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

if (existsSync('.env.e2e.local')) process.loadEnvFile('.env.e2e.local');

/**
 * Capturas del README (docs/capturas). Uso: `npm run capturas`.
 * Requisitos: la API con la base E2E (en biblioteca-API: `npm run db:e2e` y luego
 * `npm run build && npm run start:e2e`) y `npm run dev` APAGADO (usa el puerto 3001).
 * Corre contra el build de producción: sin el indicador de desarrollo de Next en las imágenes.
 */
export default defineConfig({
    testDir: './scripts/capturas',
    workers: 1,
    reporter: 'list',
    timeout: 60_000,
    use: {
        baseURL: 'http://localhost:3001',
        locale: 'es-CO',
        timezoneId: 'America/Bogota',
    },
    webServer: {
        command: 'npm run start',
        url: 'http://localhost:3001',
        reuseExistingServer: false,
        timeout: 120_000,
    },
});
