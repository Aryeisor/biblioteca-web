const reglas = new Intl.PluralRules('es');

/** "1 ejemplar disponible", "4 ejemplares disponibles". Nunca "ejemplar(es)". */
export function pluralizar(cantidad: number, singular: string, plural: string): string {
    return `${cantidad} ${reglas.select(cantidad) === 'one' ? singular : plural}`;
}
