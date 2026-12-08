import 'server-only';
import { enviar, leerRespuesta } from './nucleo';

/**
 * Lectura pública desde un Server Component. No lleva token: solo sirve para rutas públicas
 * (libros, autores, config). `import 'server-only'` hace fallar el build si alguien lo importa
 * desde un Client Component.
 *
 * El tipo T es una promesa en compilación (viene de openapi.yaml); no se valida en ejecución.
 */
export async function obtener<T>(ruta: string): Promise<T> {
    const respuesta = await enviar(ruta, { headers: { Accept: 'application/json' } });
    return leerRespuesta<T>(respuesta);
}
