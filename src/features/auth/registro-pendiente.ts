/**
 * Tras crear la cuenta, el correo pasa a la pantalla de inicio de sesión por sessionStorage y no por
 * la URL: un dato personal en la URL queda en el historial, en los logs y en el header Referer.
 */
const CLAVE = 'nexo-registro-email';

export function guardarCorreoRegistrado(email: string): void {
    try {
        sessionStorage.setItem(CLAVE, email);
    } catch {
        // Sin sessionStorage: la persona escribe su correo de nuevo, nada más.
    }
}

/** Lee el correo y lo borra: el aviso "Cuenta creada" se muestra una sola vez. */
export function tomarCorreoRegistrado(): string | null {
    try {
        const email = sessionStorage.getItem(CLAVE);
        sessionStorage.removeItem(CLAVE);
        return email;
    } catch {
        return null;
    }
}
