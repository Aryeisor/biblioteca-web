const sinAnio = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long' });
const conAnio = new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

/**
 * Fecha sin hora (ux-ui.md: lo que es una fecha se muestra como fecha): "29 de enero", y con el
 * año solo si no es el actual. La API entrega UTC; se muestra en la zona del navegador.
 * Solo en componentes del cliente: en el servidor saldría en la zona del servidor.
 */
export function formatearFecha(iso: string): string {
    const fecha = new Date(iso);
    return (fecha.getFullYear() === new Date().getFullYear() ? sinAnio : conAnio).format(fecha);
}

const fechaPublica = new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'long',
    timeZone: 'America/Bogota',
});

/**
 * Fecha completa en zona fija, para Server Components: formatearFecha usa la hora actual y la zona
 * del servidor, y con 'use cache' hace fallar `next start`.
 */
export function formatearFechaPublica(iso: string): string {
    return fechaPublica.format(new Date(iso));
}

const fechaHora = new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
});

/**
 * Fecha CON hora, solo para eventos reales (la auditoría): "29 ene 2026, 3:42 p. m."
 * (ux-ui.md, sección 2). En la zona del navegador.
 */
export function formatearFechaHora(iso: string): string {
    return fechaHora.format(new Date(iso));
}
