const reglas = new Intl.PluralRules('es');

/** Solo la palabra en singular o plural, para cuando el número va en otro elemento. */
export function palabraPlural(cantidad: number, singular: string, plural: string): string {
    return reglas.select(cantidad) === 'one' ? singular : plural;
}

/** "1 ejemplar disponible", "4 ejemplares disponibles". Nunca "ejemplar(es)". */
export function pluralizar(cantidad: number, singular: string, plural: string): string {
    return `${cantidad} ${palabraPlural(cantidad, singular, plural)}`;
}
