import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// axe revisa automáticamente unas 90 reglas de WCAG (contraste, nombres accesibles, etiquetas,
// jerarquía de encabezados, ARIA válido...). No reemplaza probar con teclado y lector de pantalla:
// encuentra cerca de un tercio de los problemas, los que se pueden detectar con código.
const PAGINAS = [
    { nombre: 'catálogo', ruta: '/' },
    { nombre: 'recién agregados', ruta: '/recientes' },
    { nombre: 'autores', ruta: '/autores' },
    { nombre: 'login', ruta: '/login' },
    { nombre: 'registro', ruta: '/registro' },
    { nombre: 'libro no encontrado', ruta: '/libros/999999999' },
    { nombre: 'página no encontrada', ruta: '/esto-no-existe' },
];

/** Sin violaciones. Si falla, el mensaje lista cada regla rota con los elementos afectados. */
async function comprobarAxe(page: Page) {
    const resultado = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

    expect(
        resultado.violations.map((v) => ({
            regla: v.id,
            impacto: v.impact,
            ayuda: v.help,
            elementos: v.nodes.map((n) => n.target.join(' ')),
        })),
    ).toEqual([]);
}

for (const tema of ['light', 'dark'] as const) {
    test.describe(`accesibilidad (tema ${tema === 'light' ? 'claro' : 'oscuro'})`, () => {
        test.use({ colorScheme: tema });

        for (const { nombre, ruta } of PAGINAS) {
            test(`${nombre} cumple WCAG 2.2 AA (reglas automáticas)`, async ({ page }) => {
                await page.goto(ruta);
                await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
                // Sin esto, axe podría revisar la página a medio cargar.
                await expect(page.getByText('Cargando libros')).toHaveCount(0);
                if (ruta === '/') {
                    await expect(page.getByRole('region', { name: 'Más leídos' })).toBeVisible();
                }

                await comprobarAxe(page);
            });
        }

        // Aparte: los ids cambian según la base, así que se entra desde el catálogo.
        test('detalle de un libro cumple WCAG 2.2 AA (reglas automáticas)', async ({ page }) => {
            await page.goto('/?disponible=true');
            const enlace = page.getByRole('article').first().getByRole('heading').getByRole('link');
            const titulo = await enlace.innerText();
            await enlace.click();
            // Al navegar, Next envía el <title> aparte y puede llegar después del contenido.
            await expect(page).toHaveTitle(`${titulo} · Nexo Literario`);
            await expect(page.getByRole('region', { name: 'Reseñas', exact: true })).toBeVisible();
            await expect(
                page.getByRole('region', { name: 'Préstamo' }).getByRole('link', {
                    name: 'Iniciar sesión',
                }),
            ).toBeVisible();
            await comprobarAxe(page);
        });
    });
}
