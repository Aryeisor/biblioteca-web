import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { Libro, LibroDetalle } from '../src/shared/api/tipos';
import { iniciarSesion, vistaPrevia } from './ayudas';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const BIBLIOTECARIO = {
    email: process.env.E2E_BIBLIOTECARIO_EMAIL ?? '',
    password: process.env.E2E_BIBLIOTECARIO_PASSWORD ?? '',
};

/**
 * La imagen VISIBLE. Next envía el contenido en un bloque oculto y React lo pasa a su sitio: durante
 * unos milisegundos hay dos copias en el DOM, y sin el filtro el localizador encuentra ambas.
 */
const imagen = (page: Page, src: string) =>
    page.locator(`img[src="${src}"]`).filter({ visible: true });

/** El ancho real de la imagen: 0 si el navegador la bloqueó (CSP, CORP) o no la pudo abrir. */
const anchoDibujado = (page: Page, src: string) =>
    imagen(page, src).evaluate((img: HTMLImageElement) => img.naturalWidth);

/**
 * Pone una portada desde el panel y comprueba que el navegador la DIBUJA: es lo único que detecta un
 * error en la CSP de la web o en el CORP de la API. Usa un libro sin portada y se la quita al final.
 */
test('portada: se pone desde el panel, se ve enseguida en el detalle y se quita', async ({
    page,
    request,
}) => {
    // Recorre varias páginas: en `npm run dev`, compilarlas la primera vez pasa de los 30 s.
    test.slow();
    test.skip(
        !BIBLIOTECARIO.email,
        'Falta .env.e2e.local con la cuenta de bibliotecario (ver .env.e2e.example).',
    );

    const lista = await request.get(`${API}/libros?limite=100`);
    const { data } = (await lista.json()) as { data: Libro[] };
    const libro = data.find((l) => l.portada === null);
    test.skip(!libro, 'Todos los libros tienen portada: no se reemplaza una real.');
    if (!libro) return;

    const detalle = `/libros/${libro.id}`;
    const panel = `/panel/libros?q=${encodeURIComponent(libro.titulo)}`;
    const botonPortada = page.getByRole('button', { name: `Portada de «${libro.titulo}»` });
    const dialogo = page.getByRole('dialog');
    const aviso = (texto: string) => page.getByRole('status').filter({ hasText: texto });

    // Next guarda el libro sin portada: después se exige que subirla vacíe esa caché.
    await page.goto(detalle);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(libro.titulo);

    // El token solo se usa para limpiar al final.
    const entrada = page.waitForResponse(
        (r) => r.url().endsWith('/auth/login') && r.request().method() === 'POST',
    );
    await iniciarSesion(
        page,
        BIBLIOTECARIO.email,
        BIBLIOTECARIO.password,
        `/login?volverA=${encodeURIComponent(panel)}`,
    );
    const { token } = (await (await entrada).json()) as { token: string };

    try {
        await botonPortada.click();

        await test.step('el diálogo cumple WCAG 2.2 AA en claro y oscuro (reglas automáticas)', async () => {
            for (const colorScheme of ['light', 'dark'] as const) {
                // Con movimiento reducido, axe no mide los colores a mitad de la transición.
                await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
                const { violations } = await new AxeBuilder({ page })
                    .include('[role="dialog"]')
                    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
                    .analyze();
                expect(violations.map((v) => `${colorScheme}: ${v.id}`)).toEqual([]);
            }
        });

        const portada = await test.step('elige una imagen, la ve y la guarda', async () => {
            await dialogo.getByLabel('Imagen', { exact: true }).setInputFiles({
                name: 'portada.png',
                mimeType: 'image/png',
                // Cualquier imagen de 300 x 450 o más sirve: un trozo de la propia pantalla.
                buffer: await page.screenshot({ clip: { x: 0, y: 0, width: 400, height: 600 } }),
            });
            await expect(
                dialogo.getByRole('img', { name: 'Vista previa de la portada' }),
            ).toBeVisible();

            const subida = page.waitForResponse(
                (r) => r.url().endsWith('/portada') && r.request().method() === 'PUT',
            );
            await dialogo.getByRole('button', { name: 'Guardar portada' }).click();
            const respuesta = await subida;
            expect(respuesta.status()).toBe(200);
            await expect(aviso(`Portada de «${libro.titulo}» guardada.`)).toBeVisible();
            await expect(botonPortada).toBeFocused();
            return ((await respuesta.json()) as LibroDetalle).portada;
        });
        if (!portada) throw new Error('La API no devolvió la portada recién subida');

        await test.step('el panel dibuja la pequeña', async () => {
            await expect.poll(() => anchoDibujado(page, portada.mini)).toBe(300);
        });

        await test.step('el detalle dibuja la grande a la primera visita', async () => {
            // Sin recargar ni esperar: si nadie vacía la caché de Next, sale el libro sin portada.
            await page.goto(detalle);
            await expect(imagen(page, portada.grande)).toBeVisible();
            await expect.poll(() => anchoDibujado(page, portada.grande)).toBe(400);
        });

        await test.step('al compartir el libro, la vista previa lleva la grande', async () => {
            const aparte = await page.context().newPage();
            const meta = await vistaPrevia(aparte, request, detalle);
            expect(await meta('image')).toBe(portada.grande);
            await aparte.close();
        });

        await test.step('si la imagen no carga queda la inicial, sin icono roto', async () => {
            await page.route('**/*.webp', (ruta) => ruta.abort());
            await page.goto(detalle);
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(libro.titulo);
            await expect(imagen(page, portada.grande)).toHaveCount(0);
            const inicial = libro.titulo.trim().charAt(0).toLocaleUpperCase('es');
            await expect(
                page.locator('article').getByText(inicial, { exact: true }).first(),
            ).toBeVisible();
            await page.unroute('**/*.webp');
        });

        await test.step('la quita', async () => {
            await page.goto(panel);
            await botonPortada.click();
            await dialogo.getByRole('button', { name: 'Quitar portada' }).click();
            await page
                .getByRole('alertdialog')
                .getByRole('button', { name: 'Quitar portada' })
                .click();
            await expect(aviso(`«${libro.titulo}» quedó sin portada.`)).toBeVisible();
            await expect(botonPortada).toBeFocused();
            await expect(imagen(page, portada.mini)).toHaveCount(0);
        });
    } finally {
        // Aunque algo falle, el libro queda como estaba. Quitarla dos veces no es un error.
        const limpieza = await request.delete(`${API}${detalle}/portada`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        expect(limpieza.status()).toBe(204);
    }
});
