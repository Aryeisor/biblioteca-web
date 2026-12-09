/**
 * Valida el destino de "?volverA=" para evitar redirecciones abiertas: solo rutas internas.
 * "//sitio.com" y "/\sitio.com" las interpretan los navegadores como otro dominio.
 */
export function rutaInternaSegura(valor: string | null | undefined, porDefecto = '/'): string {
    if (
        !valor ||
        !valor.startsWith('/') ||
        valor.startsWith('//') ||
        valor.startsWith('/\\') ||
        [...valor].some((c) => c.charCodeAt(0) < 32) // saltos de línea y otros caracteres de control
    ) {
        return porDefecto;
    }
    return valor;
}
