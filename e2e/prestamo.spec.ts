import { expect, test } from '@playwright/test';
import { cuentaNueva, iniciarSesion, registrar } from './ayudas';

const BIBLIOTECARIO = {
    email: process.env.E2E_BIBLIOTECARIO_EMAIL ?? '',
    password: process.env.E2E_BIBLIOTECARIO_PASSWORD ?? '',
};

/**
 * El flujo principal del producto, de punta a punta:
 * una persona se registra, pide un libro, lo ve en "Mis préstamos" y el bibliotecario se lo recibe.
 * Al final el stock queda como estaba: el test limpia lo que ensucia.
 */
test('registro → pedir un libro → mis préstamos → devolución en el mostrador', async ({
    page,
    browser,
}) => {
    test.skip(
        !BIBLIOTECARIO.email,
        'Falta .env.e2e.local con la cuenta de bibliotecario (ver .env.e2e.example).',
    );

    const lector = cuentaNueva();
    let titulo = '';

    await test.step('el lector crea su cuenta e inicia sesión', async () => {
        await registrar(page, lector);
        await iniciarSesion(page, lector.email, lector.password, '');
    });

    await test.step('recarga un libro con sesión sin errores de hidratación', async () => {
        const errores: string[] = [];
        // #418 en el build de producción (el del CI); el texto largo, en desarrollo.
        const anotar = (texto: string) => {
            if (/#418|hydrat/i.test(texto)) errores.push(texto);
        };
        page.on('console', (mensaje) => anotar(mensaje.text()));
        page.on('pageerror', (error) => anotar(error.message));

        await page.goto('/?disponible=true');
        await page.getByRole('article').first().getByRole('heading').getByRole('link').click();
        await expect(page).toHaveURL(/\/libros\/\d+$/);
        // Varias veces: depende de si el bloque llega antes o después que la sesión.
        for (let i = 0; i < 5; i++) {
            await page.reload();
            await expect(page.getByRole('button', { name: 'Pedir prestado' })).toBeVisible();
        }
        expect(errores).toEqual([]);
    });

    await test.step('marca un favorito, sigue ahí al recargar y lo quita en «Favoritos»', async () => {
        // Con filtro no hay filas: la primera tarjeta es siempre la misma.
        await page.goto('/?disponible=true');
        const corazon = page
            .getByRole('article')
            .first()
            .getByRole('button', { name: /^Favorito/ });
        // El corazón cambia antes de que la API responda: se espera la respuesta para recargar.
        const guardado = page.waitForResponse(
            (r) => r.request().method() === 'PUT' && r.url().includes('/favoritos/'),
        );
        await corazon.click();
        await expect(corazon).toHaveAttribute('aria-pressed', 'true');
        expect((await guardado).status()).toBe(204);

        await page.reload();
        await expect(corazon).toHaveAttribute('aria-pressed', 'true');

        await page.goto('/');
        const recientes = page.getByRole('region', { name: 'Tus favoritos' });
        await expect(recientes.getByRole('article')).toHaveCount(1);

        await page.goto('/favoritos');
        await expect(page.getByText('1 libro guardado', { exact: true })).toBeVisible();
        await expect(page.getByRole('article')).toHaveCount(1);
        const quitado = page.waitForResponse(
            (r) => r.request().method() === 'DELETE' && r.url().includes('/favoritos/'),
        );
        await corazon.click();
        expect((await quitado).status()).toBe(204);
        // La tarjeta se queda, para poder arrepentirse, hasta volver a entrar.
        await expect(page.getByText('0 libros guardados', { exact: true })).toBeVisible();
        await expect(corazon).toHaveAttribute('aria-pressed', 'false');

        await page.reload();
        await expect(page.getByRole('heading', { name: 'Aún no tienes favoritos' })).toBeVisible();
    });

    await test.step('pide un libro disponible', async () => {
        await page.goto('/?disponible=true');
        // El título se lee del enlace ANTES de navegar. Leer el <h1> justo después del clic es una
        // carrera: la navegación es del lado del cliente y el <h1> todavía puede ser "Catálogo".
        const enlace = page.getByRole('article').first().getByRole('heading').getByRole('link');
        titulo = (await enlace.textContent())?.trim() ?? '';
        expect(titulo).not.toBe('');
        await enlace.click();
        // expect(...) reintenta hasta que se cumple: espera a que la página del libro esté lista.
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);

        await page.getByRole('button', { name: 'Pedir prestado' }).click();
        await expect(
            page.getByRole('status').filter({ hasText: `Pediste «${titulo}»` }),
        ).toBeVisible();
    });

    await test.step('escribe, edita y borra su reseña', async () => {
        await page.getByRole('radio', { name: /4 estrellas/ }).check({ force: true });
        await page.getByLabel('Comentario (opcional)').fill('Muy buen libro');
        await page.getByRole('button', { name: 'Publicar reseña' }).click();
        await expect(
            page.getByRole('status').filter({ hasText: 'Reseña guardada.' }),
        ).toBeVisible();
        await expect(page.getByRole('button', { name: 'Borrar mi reseña' })).toBeVisible();

        await page.getByRole('radio', { name: /5 estrellas/ }).check({ force: true });
        await page.getByRole('button', { name: 'Actualizar reseña' }).click();
        await expect(
            page.getByRole('status').filter({ hasText: 'Reseña guardada.' }),
        ).toBeVisible();

        await page.getByRole('button', { name: 'Borrar mi reseña' }).click();
        await page.getByRole('button', { name: 'Borrar reseña' }).click();
        await expect(page.getByRole('status').filter({ hasText: 'Reseña borrada.' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Publicar reseña' })).toBeVisible();
    });

    await test.step('lo ve en "Mis préstamos"', async () => {
        await page.goto('/mis-prestamos');
        await expect(page.getByRole('heading', { level: 2, name: titulo })).toBeVisible();
    });

    await test.step('el inicio avisa cuándo vence y al filtrar no', async () => {
        const franja = page.getByRole('status').filter({ hasText: 'Tienes 1 préstamo.' });
        await page.goto('/');
        await expect(franja).toContainText(`«${titulo}»`);
        await page.goto('/?disponible=true');
        // El corazón aparece cuando ya se conoce la sesión: antes, la franja faltaría igual.
        await expect(page.getByRole('button', { name: /^Favorito/ }).first()).toBeVisible();
        await expect(franja).toHaveCount(0);
    });

    await test.step('el bibliotecario lo recibe en el mostrador', async () => {
        // Otra persona, en otro navegador: contexto nuevo, sin las cookies del lector.
        const contexto = await browser.newContext();
        const mostrador = await contexto.newPage();
        await iniciarSesion(
            mostrador,
            BIBLIOTECARIO.email,
            BIBLIOTECARIO.password,
            '/login?volverA=/panel/mostrador',
        );
        await expect(mostrador).toHaveURL(/\/panel\/mostrador/);

        // El <form role="search"> también se llama "Buscar lector": se pide el campo de búsqueda.
        const buscador = mostrador.getByRole('searchbox', { name: 'Buscar lector' });
        await buscador.fill(lector.email);
        await buscador.press('Enter');
        await mostrador.getByRole('button', { name: `Atender a ${lector.nombre}` }).click();

        await mostrador.getByRole('button', { name: `Devolver «${titulo}»` }).click();
        await expect(
            mostrador.getByRole('status').filter({ hasText: `«${titulo}» devuelto.` }),
        ).toBeVisible();

        // La base local puede tener préstamos vencidos: vale la lista o el vacío, pero no el error.
        await mostrador.getByRole('link', { name: 'Vencidos' }).click();
        await expect(
            mostrador
                .getByRole('list', { name: 'Préstamos vencidos' })
                .or(mostrador.getByRole('heading', { name: 'Nadie tiene préstamos vencidos' })),
        ).toBeVisible();
        await expect(
            mostrador.getByRole('link', { name: `Atender a ${lector.nombre}` }),
        ).toHaveCount(0);
        await contexto.close();
    });

    await test.step('el inicio ya no avisa', async () => {
        const respuesta = page.waitForResponse((r) => r.url().includes('/prestamos?'));
        await page.goto('/');
        await respuesta;
        await expect(page.getByRole('button', { name: /^Favorito/ }).first()).toBeVisible();
        await expect(page.getByRole('link', { name: 'Ver mis préstamos' })).toHaveCount(0);
    });
});
