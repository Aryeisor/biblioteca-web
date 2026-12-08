import { env } from '@/config/env';
import { ErrorApi, ErrorRed, type ErrorCampo } from './errores';

/**
 * Arma la query string omitiendo valores vacíos, null y undefined
 * (así nunca se envía el texto "null" o "undefined").
 */
export function query(params: object): string {
    const consulta = new URLSearchParams();
    for (const [clave, valor] of Object.entries(params)) {
        if (valor !== undefined && valor !== null && valor !== '') {
            consulta.set(clave, String(valor));
        }
    }
    const texto = consulta.toString();
    return texto ? `?${texto}` : '';
}

/** Hace la petición. Si ni siquiera llega a la API lanza ErrorRed; la cancelación se respeta. */
export async function enviar(ruta: string, init: RequestInit = {}): Promise<Response> {
    try {
        return await fetch(`${env.NEXT_PUBLIC_API_URL}${ruta}`, init);
    } catch (causa) {
        if (causa instanceof DOMException && causa.name === 'AbortError') throw causa;
        throw new ErrorRed({ cause: causa });
    }
}

/** Devuelve el cuerpo tipado de una respuesta 2xx; en cualquier otro caso lanza ErrorApi. */
export async function leerRespuesta<T>(res: Response): Promise<T> {
    if (res.status === 204) return undefined as T;

    const cuerpo: unknown = await res.json().catch(() => undefined);
    if (res.ok) return cuerpo as T;

    throw errorDesde(res, cuerpo);
}

function errorDesde(res: Response, cuerpo: unknown): ErrorApi {
    const datos = esObjeto(cuerpo) ? cuerpo : {};
    const espera = res.headers.get('Retry-After');

    return new ErrorApi(typeof datos.message === 'string' ? datos.message : 'Respuesta no válida', {
        status: res.status,
        code: typeof datos.code === 'string' ? datos.code : undefined,
        errores: leerErroresCampo(datos.errores),
        requestId: typeof datos.requestId === 'string' ? datos.requestId : undefined,
        reintentarEn: espera && Number.isFinite(Number(espera)) ? Number(espera) : undefined,
    });
}

function leerErroresCampo(valor: unknown): ErrorCampo[] | undefined {
    if (!Array.isArray(valor)) return undefined;
    const errores = valor.flatMap((item: unknown) =>
        esObjeto(item) && typeof item.campo === 'string' && typeof item.mensaje === 'string'
            ? [{ campo: item.campo, mensaje: item.mensaje }]
            : [],
    );
    return errores.length > 0 ? errores : undefined;
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null;
}
