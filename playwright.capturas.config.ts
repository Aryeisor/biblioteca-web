import { defineConfig } from '@playwright/test';

/**
 * Capturas del README (docs/capturas). Uso: `npm run capturas`.
 * No se ejecuta solo: scripts/capturas/generar.mjs prepara los datos, la API temporal y el build.
 * Corre contra el build de producción: sin el indicador de desarrollo de Next en las imágenes.
 */
export default defineConfig({
    testDir: './scripts/capturas',
    workers: 1,
    reporter: 'list',
    timeout: 60_000,
    expect: { timeout: 15_000 },
    use: {
        baseURL: 'http://localhost:3001',
        locale: 'es-CO',
        timezoneId: 'America/Bogota',
        // `locale` no cambia los textos propios del navegador ("Elegir archivo").
        channel: 'chromium',
        launchOptions: { args: ['--lang=es-419'], env: { ...process.env, LANGUAGE: 'es' } },
    },
    webServer: {
        command: 'npm run start',
        url: 'http://localhost:3001',
        reuseExistingServer: false,
        timeout: 120_000,
    },
});
