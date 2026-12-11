/**
 * Fija la zona horaria ANTES de que arranquen los procesos de los tests (los heredan).
 * Sin esto, un test de fechas pasa en Bogotá y falla en el servidor de GitHub, que está en UTC.
 */
export default function configurarZonaHoraria() {
    process.env.TZ = 'America/Bogota';
}
