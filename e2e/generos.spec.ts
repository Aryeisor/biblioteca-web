import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { campo, iniciarSesion } from './ayudas';

const ADMIN = {
    email: process.env.E2E_ADMIN_EMAIL ?? '',
    password: process.env.E2E_ADMIN_PASSWORD ?? '',
};

/** El administrador crea, renombra y elimina un género. Al final no queda nada de lo creado. */
test('panel de géneros: agregar, nombre repetido, renombrar y eliminar', async ({ page }) => {
    // Recorre varias páginas: en `npm run dev`, compilarlas la primera vez pasa de los 30 s.
    test.slow();
    test.skip(
        !ADMIN.email,
        'Falta .env.e2e.local con la cuenta de administrador (ver .env.e2e.example).',
    );

    // Un nombre distinto por ejecución: si una falla a medias, la siguiente no choca con ella.
    const marca = Date.now().toString(36);
    const nombre = `Fantástico ${marca}`;
    const nuevo = `Fantástico breve ${marca}`;
    const aviso = (texto: string) => page.getByRole('status').filter({ hasText: texto });
    const dialogo = page.getByRole('dialog');

    await test.step('entra al panel', async () => {
        await iniciarSesion(page, ADMIN.email, ADMIN.password, '/login?volverA=/panel/generos');
        await expect(page.getByRole('heading', { level: 2, name: 'Géneros' })).toBeVisible();
        await expect(page.getByRole('list', { name: 'Géneros del catálogo' })).toBeVisible();
    });

    await test.step('cumple WCAG 2.2 AA en claro y oscuro (reglas automáticas)', async () => {
        for (const colorScheme of ['light', 'dark'] as const) {
            // Al cambiar de tema los colores hacen una transición y axe los mediría a medio camino:
            // con movimiento reducido, globals.css la deja en 0,01 ms.
            await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
            const { violations } = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
                .analyze();
            expect(violations.map((v) => `${colorScheme}: ${v.id}`)).toEqual([]);
        }
    });

    await test.step('agrega un género', async () => {
        await page.getByRole('button', { name: 'Agregar género' }).click();
        await campo(page, 'Nombre').fill(nombre);
        await dialogo.getByRole('button', { name: 'Agregar género' }).click();
        await expect(aviso(`Género agregado: ${nombre}.`)).toBeVisible();
    });

    await test.step('el mismo nombre sin tildes y en mayúsculas se rechaza', async () => {
        await page.getByRole('button', { name: 'Agregar género' }).click();
        await campo(page, 'Nombre').fill(`FANTASTICO ${marca.toUpperCase()}`);
        await dialogo.getByRole('button', { name: 'Agregar género' }).click();
        await expect(dialogo.getByText('Ya existe un género con ese nombre.')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(dialogo).toHaveCount(0);
    });

    await test.step('lo renombra', async () => {
        await page.getByRole('button', { name: `Renombrar ${nombre}` }).click();
        await campo(page, 'Nombre').fill(nuevo);
        await dialogo.getByRole('button', { name: 'Guardar cambios' }).click();
        await expect(aviso(`Género actualizado: ${nuevo}.`)).toBeVisible();
    });

    await test.step('sin libros no aparece en el filtro del catálogo', async () => {
        await page.goto('/');
        await page.getByRole('combobox', { name: 'Género' }).click();
        await expect(page.getByRole('option', { name: 'Todos los géneros' })).toBeVisible();
        await expect(page.getByRole('option', { name: nuevo })).toHaveCount(0);
    });

    await test.step('lo elimina', async () => {
        await page.goto('/panel/generos');
        await page.getByRole('button', { name: `Eliminar ${nuevo}` }).click();
        await page.getByRole('button', { name: 'Eliminar género' }).click();
        await expect(aviso(`«${nuevo}» fue eliminado.`)).toBeVisible();
        await expect(page.getByRole('button', { name: `Renombrar ${nuevo}` })).toHaveCount(0);
    });
});
