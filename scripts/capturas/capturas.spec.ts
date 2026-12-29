import { devices, expect, test, type Page } from '@playwright/test';
import { campo, iniciarSesion } from '../../e2e/ayudas';

// Personas ficticias de datos.sql. Solo existen en la base temporal que crea generar.mjs.
const PASSWORD = 'capturas-nexo-clave';
const LECTOR = 'laura.benitez@nexo.test';
const BIBLIOTECARIO = 'julian.ortega@nexo.test';
const ADMIN = 'marta.salcedo@nexo.test';

const ESCRITORIO = { viewport: { width: 1280, height: 800 } };
// Para listas: en 800 px de alto no se alcanza a ver de qué tratan.
const ALTA = { width: 1280, height: 1200 };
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
    // Y a que las portadas a la vista estén dibujadas: las de más abajo cargan al desplazarse.
    await page.waitForFunction(() =>
        [...document.images]
            .filter((img) => {
                const { top, bottom, width } = img.getBoundingClientRect();
                return width > 0 && bottom > 0 && top < innerHeight;
            })
            .every((img) => img.complete && img.naturalWidth > 0),
    );
    await page.screenshot({ path: `docs/capturas/${nombre}.png` });
}

async function abrirLibro(page: Page, titulo: string) {
    await page.goto(`/?q=${encodeURIComponent(titulo)}`);
    await page.getByRole('article').getByRole('link', { name: titulo, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible();
}

test.describe('escritorio, tema claro', () => {
    test.use({ ...ESCRITORIO, colorScheme: 'light' });

    test('catálogo', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('article').first()).toBeVisible();
        await capturar(page, '01-catalogo-claro');
    });

    test('lector: detalle, reseñas, préstamos y favoritos', async ({ page }) => {
        await iniciarSesion(page, LECTOR, PASSWORD);
        await abrirLibro(page, 'Cien años de soledad');
        await expect(page.getByRole('button', { name: 'Pedir prestado' })).toBeVisible();
        await capturar(page, '02-detalle-libro');

        const resenas = page.getByRole('region', { name: 'Reseñas', exact: true });
        await expect(resenas.getByText('Ana Torres')).toBeVisible();
        await page.setViewportSize(ALTA);
        await resenas.evaluate((el) => el.scrollIntoView({ block: 'end' }));
        await capturar(page, '13-resenas');
        await page.setViewportSize(ESCRITORIO.viewport);

        await page.goto('/mis-prestamos');
        await expect(page.getByRole('heading', { level: 2, name: 'Rayuela' })).toBeVisible();
        await capturar(page, '03-mis-prestamos');

        await page.goto('/favoritos');
        await expect(page.getByRole('article').first()).toBeVisible();
        await capturar(page, '11-favoritos');
    });

    test('bibliotecario: mostrador', async ({ page }) => {
        await iniciarSesion(page, BIBLIOTECARIO, PASSWORD);
        await page.goto('/panel/mostrador');
        const buscador = page.getByRole('searchbox', { name: 'Buscar lector' });
        await buscador.fill('laura');
        await buscador.press('Enter');
        await page.getByRole('button', { name: /^Atender a Laura Benítez/ }).click();
        await expect(page.getByText('Préstamos activos')).toBeVisible();
        await capturar(page, '04-mostrador');

        await page.goto('/panel/libros?q=hobbit');
        await page.getByRole('button', { name: 'Portada de «El hobbit»' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await capturar(page, '12-portada-dialogo');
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
        await iniciarSesion(page, ADMIN, PASSWORD);
        await page.goto('/panel');
        await expect(
            page.getByRole('heading', { level: 1, name: 'Panel de gestión' }),
        ).toBeVisible();
        await capturar(page, '06-panel-admin');

        await page.setViewportSize(ALTA);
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
