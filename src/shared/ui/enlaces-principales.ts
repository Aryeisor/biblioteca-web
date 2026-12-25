/** Enlaces de la navegación principal: los usan la barra de escritorio y el menú móvil. */
export const ENLACES_PRINCIPALES = [
    { href: '/', etiqueta: 'Catálogo', requiereSesion: false },
    { href: '/autores', etiqueta: 'Autores', requiereSesion: false },
    { href: '/mis-prestamos', etiqueta: 'Mis préstamos', requiereSesion: true },
    { href: '/favoritos', etiqueta: 'Favoritos', requiereSesion: true },
] as const;

/** Enlaces visibles según haya sesión (mientras se comprueba, solo los públicos). */
export function enlacesVisibles(conSesion: boolean) {
    return ENLACES_PRINCIPALES.filter((enlace) => conSesion || !enlace.requiereSesion);
}
