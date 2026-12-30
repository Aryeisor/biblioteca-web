import { expect, type APIRequestContext, type Page } from '@playwright/test';

export interface Cuenta {
    nombre: string;
    email: string;
    password: string;
}

/** Una cuenta nueva por ejecución: los tests no dependen de datos que alguien pudo cambiar a mano. */
/**
 * Un campo VISIBLE por su etiqueta. Con cacheComponents, Next no desmonta la página anterior:
 * la esconde con <Activity> (display: none). Tras registrarse, el formulario de registro sigue en
 * el DOM, oculto, y también tiene un campo "Correo". Sin el filtro, el localizador encuentra dos.
 */
export function campo(page: Page, etiqueta: string) {
    return page.getByLabel(etiqueta, { exact: true }).filter({ visible: true });
}

export function cuentaNueva(): Cuenta {
    const marca = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    return {
        nombre: `Lector E2E ${marca}`,
        email: `e2e-${marca}@correo.com`,
        password: 'lectura-de-prueba-123',
    };
}

export async function registrar(page: Page, cuenta: Cuenta) {
    await page.goto('/registro');
    await campo(page, 'Nombre').fill(cuenta.nombre);
    await campo(page, 'Correo').fill(cuenta.email);
    await campo(page, 'Contraseña').fill(cuenta.password);
    await page.getByRole('button', { name: 'Crear cuenta' }).click();

    // El registro lleva al login con el aviso y el correo ya escrito.
    await expect(page.getByRole('heading', { level: 1, name: 'Iniciar sesión' })).toBeVisible();
    await expect(page.getByRole('status')).toContainText('Cuenta creada');
    await expect(campo(page, 'Correo')).toHaveValue(cuenta.email);
}

export async function iniciarSesion(page: Page, email: string, password: string, ruta = '/login') {
    if (ruta) await page.goto(ruta);
    await campo(page, 'Correo').fill(email);
    await campo(page, 'Contraseña').fill(password);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page).not.toHaveURL(/\/login/);
}

/**
 * Lee las etiquetas og: de una página como las recibe WhatsApp, que no ejecuta JavaScript: solo cuenta
 * lo que viene en el <head>. A un navegador, Next se las envía más tarde, dentro del <body>: un test con
 * uno normal pasaría aunque WhatsApp no viera nada. Reemplaza el contenido de `page`.
 */
export async function vistaPrevia(page: Page, request: APIRequestContext, ruta: string) {
    const respuesta = await request.get(ruta, {
        headers: { 'User-Agent': 'WhatsApp/2.23.20.0 A' },
    });
    // Página limpia: si no, los scripts de la anterior siguen vivos y añaden sus propias etiquetas.
    await page.goto('about:blank');
    await page.setContent((await respuesta.text()).split('</head>')[0] ?? '');
    return (nombre: string) =>
        page.locator(`meta[property="og:${nombre}"]`).getAttribute('content');
}
