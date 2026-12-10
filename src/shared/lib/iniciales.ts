/** Iniciales para un círculo de avatar: "Gabriel García Márquez" → "GG", "Aryeisor" → "A". */
export function iniciales(nombre: string): string {
    return nombre
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte.charAt(0).toLocaleUpperCase('es'))
        .join('');
}
