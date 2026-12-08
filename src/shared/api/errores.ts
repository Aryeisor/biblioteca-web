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

/** La petición no llegó a la API (sin red, API caída, CORS). No hay respuesta HTTP. */
export class ErrorRed extends Error {
    constructor(opciones?: { cause?: unknown }) {
        super('No se pudo conectar con la API', opciones);
        this.name = 'ErrorRed';
    }
}
