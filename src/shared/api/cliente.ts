import { ErrorApi } from './errores';
import { borrarMarcaSesion, marcarSesion } from './marca-sesion';
import { enviar, leerRespuesta } from './nucleo';
import type { Token } from './tipos';

/**
 * Cliente HTTP del NAVEGADOR (arquitectura-frontend.md, D1).
 * - El access token vive solo en esta variable: nunca en localStorage ni en cookies de JS.
 * - El refresh token es una cookie httpOnly de la API: JavaScript no la ve, solo la envía.
 * - Un solo refresh a la vez: todas las peticiones que fallen juntas comparten la misma promesa,
 *   porque cada refresh invalida el anterior (rotación).
 */
let token: string | null = null;
let refrescando: Promise<boolean> | null = null;

/** Guarda el token en memoria y mantiene al día la marca "hubo sesión" (ver marca-sesion.ts). */
export function establecerToken(nuevo: string | null): void {
    token = nuevo;
    if (nuevo) marcarSesion();
    else borrarMarcaSesion();
}

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

async function pedirRefresh(intentos = 3): Promise<boolean> {
    const respuesta = await enviar('/auth/refresh', { method: 'POST', credentials: 'include' });

    if (respuesta.ok) {
        establecerToken((await leerRespuesta<Token>(respuesta)).token);
        return true;
    }
    // 409 REFRESH_EN_CURSO: otra pestaña acaba de renovar. No es "sin sesión": se espera y reintenta.
    if (respuesta.status === 409 && intentos > 1) {
        await esperar(500);
        return pedirRefresh(intentos - 1);
    }
    // Solo el 401 significa "no hay sesión". Un 429 o un 500 no cierran la sesión: se lanzan.
    if (respuesta.status === 401) {
        establecerToken(null);
        return false;
    }
    return leerRespuesta<never>(respuesta);
}

/** Devuelve true si hay sesión (y deja un token nuevo en memoria) o false si hay que iniciar sesión. */
export function refrescarSesion(): Promise<boolean> {
    refrescando ??= pedirRefresh().finally(() => {
        refrescando = null;
    });
    return refrescando;
}

/**
 * Petición a la API desde el navegador. Si el access token venció, renueva la sesión y
 * repite la petición UNA vez. `reintentar = false` para las rutas de autenticación.
 */
export async function pedir<T>(
    ruta: string,
    init: RequestInit = {},
    reintentar = true,
): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    // Casi todo cuerpo es JSON. Quien envía un archivo pone su propio tipo.
    if (init.body !== undefined && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);

    // credentials: 'include' por la cookie de refresco. Solo la usa /auth, que va por esta misma app (nucleo.ts).
    const respuesta = await enviar(ruta, { ...init, headers, credentials: 'include' });

    try {
        return await leerRespuesta<T>(respuesta);
    } catch (error) {
        if (
            reintentar &&
            error instanceof ErrorApi &&
            error.code === 'TOKEN_EXPIRADO' &&
            (await refrescarSesion())
        ) {
            return pedir<T>(ruta, init, false);
        }
        throw error;
    }
}
