/**
 * Marca "en este navegador hubo una sesión", en localStorage.
 *
 * Para qué: al abrir la app hay que preguntar a la API si la cookie de refresco sigue viva
 * (POST /auth/refresh). Sin la marca, CADA visitante anónimo hacía esa petición en cada carga, y la
 * API la limita por IP (60 cada 15 min). Detrás de una misma IP (una biblioteca, una oficina), los
 * anónimos agotaban el límite y las personas con sesión aparecían desconectadas.
 *
 * No es un secreto ni da acceso a nada: solo dice "vale la pena preguntar". El refresh token sigue
 * en la cookie httpOnly, fuera del alcance de JavaScript. Si alguien la falsifica, la API responde
 * 401 y la marca se borra.
 */
const CLAVE = 'nexo-hubo-sesion';

export function marcarSesion(): void {
    try {
        localStorage.setItem(CLAVE, '1');
    } catch {
        // Sin localStorage (modo privado estricto): cada carga preguntará, como antes. Nada se rompe.
    }
}

export function borrarMarcaSesion(): void {
    try {
        localStorage.removeItem(CLAVE);
    } catch {
        // Igual que arriba.
    }
}

/** Si no se puede leer localStorage, se asume que sí: mejor una petición de más que perder la sesión. */
export function huboSesion(): boolean {
    try {
        return localStorage.getItem(CLAVE) === '1';
    } catch {
        return true;
    }
}
