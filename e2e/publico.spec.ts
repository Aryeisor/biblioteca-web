import { expect, test } from '@playwright/test';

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
        await expect(page.getByRole('heading', { level: 2, name: 'Valoración' })).toBeVisible();
        await expect(page.getByRole('heading', { level: 2, name: 'Reseñas' })).toBeVisible();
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

    test('las páginas privadas mandan al login y recuerdan a dónde ibas', async ({ page }) => {
        await page.goto('/mis-prestamos');
        await expect(page).toHaveURL(/\/login\?volverA=%2Fmis-prestamos/);
        await expect(page.getByRole('heading', { level: 1, name: 'Iniciar sesión' })).toBeVisible();
    });
});
