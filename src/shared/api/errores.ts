export interface ErrorCampo {
    campo: string;
    mensaje: string;
}

interface OpcionesErrorApi {
    status: number;
    code?: string | undefined;
    errores?: ErrorCampo[] | undefined;
    requestId?: string | undefined;
    reintentarEn?: number | undefined;
}

/**
 * Error que devuelve la API (cualquier respuesta que no sea 2xx).
 * Es una clase y no un objeto plano para tener `instanceof`, `stack` y `message`.
 * La lógica decide por `code` y, si no existe, por `status`; nunca por el texto de `message`.
 */
export class ErrorApi extends Error {
    readonly status: number;
    readonly code: string | undefined;
    readonly errores: ErrorCampo[] | undefined;
    readonly requestId: string | undefined;
    /** Segundos que indica el header Retry-After en un 429. */
    readonly reintentarEn: number | undefined;

    constructor(mensaje: string, opciones: OpcionesErrorApi) {
        super(mensaje);
        this.name = 'ErrorApi';
        this.status = opciones.status;
        this.code = opciones.code;
        this.errores = opciones.errores;
        this.requestId = opciones.requestId;
        this.reintentarEn = opciones.reintentarEn;
    }
}

/**
 * La petición no llegó a la API (sin red, API caída, CORS). No hay respuesta HTTP.
 * En `/auth`, que pasa por Next, una API caída llega como un 5xx y es un ErrorApi.
 */
export class ErrorRed extends Error {
    constructor(opciones?: { cause?: unknown }) {
        super('No se pudo conectar con la API', opciones);
        this.name = 'ErrorRed';
    }
}

function formatearEspera(segundos: number): string {
    return segundos >= 60 ? `${Math.ceil(segundos / 60)} min` : `${segundos} s`;
}

/**
 * Traductor único de errores a texto para la persona (ux-ui.md, sección 8).
 * Los casos que dependen de la pantalla (credenciales en el login, correo duplicado en el
 * registro, los 409 de préstamos) los resuelve cada formulario antes de llamar aquí.
 */
export function mensajeError(error: unknown): string {
    if (error instanceof ErrorRed) {
        return 'No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.';
    }
    if (!(error instanceof ErrorApi)) {
        return 'No pudimos completar la acción. Inténtalo de nuevo.';
    }
    if (error.status === 429) {
        const espera = error.reintentarEn ? formatearEspera(error.reintentarEn) : null;
        if (error.code === 'DEMASIADOS_REGISTROS') {
            return 'Se crearon muchas cuentas desde tu conexión. Vuelve a intentarlo más tarde.';
        }
        if (error.code === 'DEMASIADOS_INTENTOS') {
            return espera
                ? `Demasiados intentos con este correo. Espera ${espera} e inténtalo de nuevo.`
                : 'Demasiados intentos con este correo. Inténtalo de nuevo más tarde.';
        }
        return espera
            ? `Demasiados intentos. Vuelve a intentarlo en ${espera}.`
            : 'Demasiados intentos. Vuelve a intentarlo más tarde.';
    }
    if (error.status >= 500) {
        return error.requestId
            ? `Algo salió mal de nuestro lado. Inténtalo de nuevo. Si sigue pasando, comparte este código: ${error.requestId}`
            : 'Algo salió mal de nuestro lado. Inténtalo de nuevo.';
    }
    if (error.code === 'RESENA_REQUIERE_PRESTAMO') {
        return 'Solo puedes reseñar un libro que hayas tenido prestado.';
    }
    if (error.code === 'LIMITE_FAVORITOS') {
        return 'Llegaste al máximo de favoritos. Quita alguno para guardar otro.';
    }
    if (error.code === 'PERMISO_DENEGADO') {
        return 'No tienes permiso para hacer esto.';
    }
    // Los demás mensajes de la API ya vienen en español y pensados para la persona.
    return error.message;
}
