import { expect, test } from '@playwright/test';
import { vistaPrevia } from './ayudas';

// Lo que ve cualquier persona sin cuenta. Corre en escritorio y en móvil.
test.describe('sin sesión', () => {
    test('el catálogo carga y la búsqueda queda en la URL', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible();
        await expect(page.getByRole('article').first()).toBeVisible();

        await page.getByRole('searchbox').first().fill('a');
        await page.getByRole('searchbox').first().press('Enter');
        // "Todo se comparte con un enlace": la búsqueda vive en la URL.
        await expect(page).toHaveURL(/[?&]q=a/);
    });

    test('el inicio muestra filas y al filtrar deja solo los resultados', async ({ page }) => {
        await page.goto('/');
        const masLeidos = page.getByRole('region', { name: 'Más leídos' });
        await expect(masLeidos.getByRole('article').first()).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Todos los libros' })).toBeVisible();
        const verGenero = page.getByRole('link', { name: /^Ver todos los libros de/ }).first();
        await expect(verGenero).toBeVisible();

        // La página nunca se desplaza de lado (WCAG 1.4.10).
        const sobra = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(sobra).toBe(0);

        await verGenero.click();
        await expect(page).toHaveURL(/[?&]genero=\d+/);
        await expect(masLeidos).toBeHidden();
        await expect(page.getByRole('article').first()).toBeVisible();
    });

    test('«Recién agregados» lleva a su página, con lo último primero y un tope', async ({
        page,
    }) => {
        await page.goto('/');
        const recientes = page.getByRole('region', { name: 'Recién agregados' });
        const primero = recientes.getByRole('article').first().getByRole('heading');
        await expect(primero).toBeVisible();
        const titulo = (await primero.textContent())?.trim() ?? '';

        await recientes.getByRole('link', { name: 'Ver más libros recién agregados' }).click();
        await expect(page).toHaveURL('/recientes');
        await expect(
            page.getByRole('heading', { level: 1, name: 'Recién agregados' }),
        ).toBeVisible();
        await expect(page.getByRole('article').first().getByRole('heading')).toHaveText(titulo);
        expect(await page.getByRole('article').count()).toBeLessThanOrEqual(9);
    });

    test('compartir desde una tarjeta copia el enlace del libro sin abrirlo', async ({ page }) => {
        // En móvil Playwright no puede cerrar el menú del sistema: se quita y queda la copia.
        await page.addInitScript(() => {
            Reflect.deleteProperty(Navigator.prototype, 'share');
            Object.defineProperty(navigator, 'clipboard', {
                value: {
                    writeText: async (texto: string) => {
                        document.documentElement.dataset.copiado = texto;
                    },
                },
            });
        });
        await page.goto('/?disponible=true');
        const tarjeta = page.getByRole('article').first();
        const href = await tarjeta.getByRole('heading').getByRole('link').getAttribute('href');
        // El botón ya se ve antes de que React lo active: se repite hasta que responda.
        await expect(async () => {
            await tarjeta.getByRole('button', { name: /^Compartir/ }).click();
            await expect(tarjeta.getByText('Enlace copiado')).toBeVisible({ timeout: 1000 });
        }).toPass();
        await expect(page.locator('html')).toHaveAttribute(
            'data-copiado',
            `http://localhost:3001${href}`,
        );
        await expect(page).toHaveURL('/?disponible=true');
    });

    test('un enlace con filtros abre la página ya filtrada', async ({ page }) => {
        await page.goto('/?disponible=true');
        await expect(page.getByRole('article').first()).toBeVisible();
        // Ninguna tarjeta de un catálogo "solo disponibles" puede decir "Agotado".
        await expect(page.getByRole('article').filter({ hasText: 'Agotado' })).toHaveCount(0);
    });

    test('el filtro de género queda en la URL y un género inexistente no rompe la página', async ({
        page,
    }) => {
        await page.goto('/');
        await page.getByRole('combobox', { name: 'Género' }).click();
        // La primera opción es "Todos los géneros": se elige la siguiente.
        await page.getByRole('option').nth(1).click();
        await expect(page).toHaveURL(/[?&]genero=\d+/);
        await expect(page.getByRole('combobox', { name: 'Género' })).not.toHaveText(
            'Todos los géneros',
        );

        await page.goto('/?genero=999999');
        await expect(page.getByRole('combobox', { name: 'Género' })).toHaveText(
            'Todos los géneros',
        );
        await expect(
            page.getByRole('heading', { name: 'No encontramos libros con esa búsqueda' }),
        ).toBeVisible();
    });

    test('el detalle de un libro invita a iniciar sesión para pedirlo', async ({ page }) => {
        await page.goto('/?disponible=true');
        const enlace = page.getByRole('article').first().getByRole('heading').getByRole('link');
        const titulo = (await enlace.textContent())?.trim() ?? '';
        await enlace.click();

        await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);
        for (const name of ['Préstamo', 'Tu reseña', 'Reseñas']) {
            await expect(page.getByRole('region', { name, exact: true })).toBeVisible();
        }
        await expect(page.getByRole('button', { name: 'Pedir prestado' })).toHaveCount(0);
        await expect(page.getByRole('link', { name: /iniciar sesión/i }).last()).toBeVisible();
    });

    test('el corazón de una tarjeta lleva al login y recuerda el libro', async ({ page }) => {
        await page.goto('/');
        await page
            .getByRole('article')
            .first()
            .getByRole('link', { name: /^Favorito: inicia sesión/ })
            .click();
        await expect(page).toHaveURL(/\/login\?volverA=%2Flibros%2F\d+$/);
    });

    test('un libro que no existe muestra su propia página de "no encontrado"', async ({ page }) => {
        await page.goto('/libros/999999999');
        await expect(
            page.getByRole('heading', { level: 1, name: 'No encontramos este libro' }),
        ).toBeVisible();
    });

    test('una dirección que no existe responde 404 con la página de la app', async ({ page }) => {
        const respuesta = await page.goto('/esto-no-existe');
        expect(respuesta?.status()).toBe(404);
        await expect(page).toHaveTitle('Página no encontrada · Nexo Literario');
        await expect(
            page.getByRole('heading', { level: 1, name: 'No encontramos esta página' }),
        ).toBeVisible();
        await page.getByRole('link', { name: 'Ir al catálogo' }).click();
        await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible();
    });

    test('al compartir un libro, WhatsApp recibe su título, su texto y una imagen que abre', async ({
        page,
        request,
    }) => {
        await page.goto('/');
        const enlace = page.getByRole('article').first().getByRole('heading').getByRole('link');
        const titulo = (await enlace.textContent())?.trim() ?? '';
        const ruta = (await enlace.getAttribute('href')) ?? '';

        const meta = await vistaPrevia(page, request, ruta);
        expect(await meta('title')).toBe(titulo);
        expect(await meta('description')).toMatch(/^De /);
        expect(await meta('url')).toBe(`http://localhost:3001${ruta}`);
        const imagen = await request.get((await meta('image')) ?? '');
        expect(imagen.status()).toBe(200);
        expect(imagen.headers()['content-type']).toMatch(/^image\//);
    });

    test('las páginas privadas mandan al login y recuerdan a dónde ibas', async ({ page }) => {
        await page.goto('/mis-prestamos');
        await expect(page).toHaveURL(/\/login\?volverA=%2Fmis-prestamos/);
        await expect(page.getByRole('heading', { level: 1, name: 'Iniciar sesión' })).toBeVisible();
    });
});
