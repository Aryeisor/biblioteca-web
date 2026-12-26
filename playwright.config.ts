import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Cuentas de prueba (no se suben a Git). Ver .env.e2e.example.
if (existsSync('.env.e2e.local')) process.loadEnvFile('.env.e2e.local');

const URL_BASE = 'http://localhost:3001';

/**
 * Tests de punta a punta: un navegador real contra el frontend y la API real (con su base de datos).
 * Requisito: biblioteca-API corriendo en http://localhost:3000 (docker compose up).
 */
export default defineConfig({
    testDir: './e2e',
    // Los flujos comparten la base de datos de desarrollo: uno a la vez, en orden.
    fullyParallel: false,
    workers: 1,
    // En local no se reintenta: un fallo intermitente es un bug que hay que ver, no esconder.
    retries: process.env.CI ? 1 : 0,
    forbidOnly: Boolean(process.env.CI),
    reporter: [['list'], ['html', { open: 'never' }]],
    // En `npm run dev`, Next compila cada página la PRIMERA vez que se visita (y recompila si
    // cambia la configuración): eso puede pasar de los 5 s por defecto. En producción sobra.
    expect: { timeout: 15_000 },
    use: {
        baseURL: URL_BASE,
        locale: 'es-CO',
        timezoneId: 'America/Bogota',
        // Si un test falla, se guarda el recorrido (capturas, red, consola) para verlo con `npx playwright show-trace`.
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    projects: [
        { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
        { name: 'movil', use: { ...devices['Pixel 7'] }, testIgnore: /prestamo|generos|portadas/ },
    ],
    // En local: reutiliza tu `npm run dev` si está abierto, o lo arranca.
    // En el CI: el build de producción (`npm run build` ya corrió en un paso anterior).
    webServer: {
        command: process.env.CI ? 'npm run start' : 'npm run dev',
        url: URL_BASE,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
    },
});
