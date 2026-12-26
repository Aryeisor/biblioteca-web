import { expect, test, type Page } from '@playwright/test';
import type { Libro, LibroDetalle } from '../src/shared/api/tipos';
import { iniciarSesion } from './ayudas';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const BIBLIOTECARIO = {
    email: process.env.E2E_BIBLIOTECARIO_EMAIL ?? '',
    password: process.env.E2E_BIBLIOTECARIO_PASSWORD ?? '',
};

const imagen = (page: Page, src: string) => page.locator(`img[src="${src}"]`);

/** El ancho real de la imagen: 0 si el navegador la bloqueó (CSP, CORP) o no la pudo abrir. */
const anchoDibujado = (page: Page, src: string) =>
    imagen(page, src).evaluate((img: HTMLImageElement) => img.naturalWidth);

/**
 * Sube una portada de verdad y comprueba que el navegador la DIBUJA: es lo único que detecta un error
 * en la CSP de la web o en el CORP de la API. Usa un libro sin portada y se la quita al final.
 */
test('la portada se ve en el detalle y en el panel, y si no carga queda la inicial', async ({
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

    // Un solo inicio de sesión para la web y para subir: la API limita los intentos por cuenta.
    const entrada = page.waitForResponse(
        (r) => r.url().endsWith('/auth/login') && r.request().method() === 'POST',
    );
    await iniciarSesion(
        page,
        BIBLIOTECARIO.email,
        BIBLIOTECARIO.password,
        '/login?volverA=/panel/libros',
    );
    const { token } = (await (await entrada).json()) as { token: string };
    const headers = { Authorization: `Bearer ${token}` };
    const rutaPortada = `${API}/libros/${libro.id}/portada`;

    try {
        // Cualquier imagen de 300 x 450 o más sirve: un trozo de la propia pantalla.
        const subida = await request.put(rutaPortada, {
            headers: { ...headers, 'Content-Type': 'image/png' },
            data: await page.screenshot({ clip: { x: 0, y: 0, width: 400, height: 600 } }),
        });
        expect(subida.status()).toBe(200);
        const { portada } = (await subida.json()) as LibroDetalle;
        if (!portada) throw new Error('La API no devolvió la portada recién subida');

        await test.step('el detalle dibuja la grande', async () => {
            // La subida no pasa por la web: su caché del libro puede tardar unos segundos en vencer.
            await expect(async () => {
                await page.goto(`/libros/${libro.id}`);
                await expect(imagen(page, portada.grande)).toBeVisible({ timeout: 3_000 });
            }).toPass({ timeout: 60_000 });
            await expect.poll(() => anchoDibujado(page, portada.grande)).toBe(400);
        });

        await test.step('el panel de libros dibuja la pequeña', async () => {
            await page.goto(`/panel/libros?q=${encodeURIComponent(libro.titulo)}`);
            await expect(imagen(page, portada.mini)).toBeVisible();
            await expect.poll(() => anchoDibujado(page, portada.mini)).toBe(300);
        });

        await test.step('si la imagen no carga queda la inicial, sin icono roto', async () => {
            await page.route('**/*.webp', (ruta) => ruta.abort());
            await page.goto(`/libros/${libro.id}`);
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(libro.titulo);
            await expect(imagen(page, portada.grande)).toHaveCount(0);
            const inicial = libro.titulo.trim().charAt(0).toLocaleUpperCase('es');
            await expect(
                page.locator('article').getByText(inicial, { exact: true }).first(),
            ).toBeVisible();
        });
    } finally {
        // Aunque algo falle: el libro queda como estaba.
        expect((await request.delete(rutaPortada, { headers })).status()).toBe(204);
    }
});
