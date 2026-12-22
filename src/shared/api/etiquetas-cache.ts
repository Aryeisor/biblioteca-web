/**
 * Etiquetas de la caché de Next ('use cache' + cacheTag). En un solo lugar porque las usan varias
 * features: cambiar el nombre de un autor también cambia cómo se ven sus libros.
 */
export const ETIQUETAS_CACHE = {
    libros: 'libros',
    autores: 'autores',
    generos: 'generos',
} as const;
