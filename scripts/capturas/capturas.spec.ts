import { devices, expect, test, type Page } from '@playwright/test';
import { campo, iniciarSesion } from '../../e2e/ayudas';

// Cuentas del seed del backend (db/e2e.ts). Solo existen en la base desechable biblioteca_e2e.
const CUENTAS = {
    lector: { email: 'lector.e2e@biblioteca.test', password: 'lector-e2e-clave' },
    bibliotecario: {
        email: 'bibliotecario.e2e@biblioteca.test',
        password: 'bibliotecario-e2e-clave',
    },
    admin: { email: 'admin.e2e@biblioteca.test', password: 'admin-e2e-clave' },
};

const ESCRITORIO = { viewport: { width: 1280, height: 800 } };
// Del Pixel 7 se toma todo MENOS el navegador (`defaultBrowserType`): cambiar de navegador dentro
// de un describe obliga a Playwright a abrir otro proceso, y eso no se permite. Todo usa Chromium.
const pixel = devices['Pixel 7'];
const MOVIL = {
    viewport: pixel.viewport,
    userAgent: pixel.userAgent,
    deviceScaleFactor: pixel.deviceScaleFactor,
    isMobile: pixel.isMobile,
    hasTouch: pixel.hasTouch,
};

async function capturar(page: Page, nombre: string) {
    // Espera a que no queden esqueletos de carga: la captura muestra la página terminada.
    await expect(page.locator('.animate-pulse')).toHaveCount(0);
    await page.screenshot({ path: `docs/capturas/${nombre}.png` });
}

test.describe('escritorio, tema claro', () => {
    test.use({ ...ESCRITORIO, colorScheme: 'light' });

    test('catálogo', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('article').first()).toBeVisible();
        await capturar(page, '01-catalogo-claro');
    });

    test('lector: detalle de libro y mis préstamos', async ({ page }) => {
        await iniciarSesion(page, CUENTAS.lector.email, CUENTAS.lector.password);
        await page.goto('/?disponible=true');
        await page.getByRole('article').first().getByRole('heading').getByRole('link').click();
        await expect(page).toHaveURL(/\/libros\/\d+$/);
        await capturar(page, '02-detalle-libro');

        const pedir = page.getByRole('button', { name: 'Pedir prestado' });
        if (await pedir.isVisible()) {
            await pedir.click();
            await expect(page.getByRole('status').filter({ hasText: 'Pediste' })).toBeVisible();
        }
        await page.goto('/mis-prestamos');
        await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
        await capturar(page, '03-mis-prestamos');
    });

    test('bibliotecario: mostrador', async ({ page }) => {
        await iniciarSesion(page, CUENTAS.bibliotecario.email, CUENTAS.bibliotecario.password);
        await page.goto('/panel/mostrador');
        const buscador = page.getByRole('searchbox', { name: 'Buscar lector' });
        await buscador.fill('lector.e2e');
        await buscador.press('Enter');
        await page.getByRole('button', { name: /^Atender a Lector E2E/ }).click();
        await expect(page.getByText('Préstamos activos')).toBeVisible();
        await capturar(page, '04-mostrador');
    });
});

test.describe('escritorio, tema oscuro', () => {
    test.use({ ...ESCRITORIO, colorScheme: 'dark' });

    test('catálogo', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('article').first()).toBeVisible();
        await capturar(page, '05-catalogo-oscuro');
    });

    test('admin: panel y auditoría', async ({ page }) => {
        await iniciarSesion(page, CUENTAS.admin.email, CUENTAS.admin.password);
        await page.goto('/panel');
        await expect(
            page.getByRole('heading', { level: 1, name: 'Panel de gestión' }),
        ).toBeVisible();
        await capturar(page, '06-panel-admin');

        await page.goto('/panel/auditoria');
        await expect(page.getByRole('list').locator('li').first()).toBeVisible();
        await capturar(page, '07-auditoria');
    });
});

test.describe('móvil', () => {
    test.use({ ...MOVIL, colorScheme: 'light' });

    test('catálogo y menú', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('article').first()).toBeVisible();
        await capturar(page, '08-movil-catalogo');

        await page.getByRole('button', { name: /menú/i }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.screenshot({ path: 'docs/capturas/09-movil-menu.png' });
    });

    test('login', async ({ page }) => {
        await page.goto('/login');
        await expect(campo(page, 'Correo')).toBeVisible();
        await capturar(page, '10-movil-login');
    });
});
