import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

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
];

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

                const resultado = await new AxeBuilder({ page })
                    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
                    .analyze();

                // Si falla, el mensaje lista cada regla rota con los elementos afectados.
                expect(
                    resultado.violations.map((v) => ({
                        regla: v.id,
                        impacto: v.impact,
                        ayuda: v.help,
                        elementos: v.nodes.map((n) => n.target.join(' ')),
                    })),
                ).toEqual([]);
            });
        }
    });
}
