/** Página de reseñas de la URL (`?resenas=`). La escribe cualquiera: lo inválido es la página 1. */
export function paginaDeResenas(valor: string | string[] | undefined): number {
    if (typeof valor !== 'string' || !/^[1-9]\d{0,5}$/.test(valor)) return 1;
    const pagina = Number(valor);
    return pagina <= 10_000 ? pagina : 1;
}
