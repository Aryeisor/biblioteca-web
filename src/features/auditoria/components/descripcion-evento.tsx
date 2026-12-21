import type { ReactNode } from 'react';
import type { EntradaAuditoria } from '@/shared/api/tipos';
import { ETIQUETA_ROL } from '@/shared/auth/roles';

function texto(valor: unknown): string | null {
    return typeof valor === 'string' ? valor : null;
}

function rol(valor: unknown): string {
    const t = texto(valor);
    return t && t in ETIQUETA_ROL ? ETIQUETA_ROL[t as keyof typeof ETIQUETA_ROL] : (t ?? '¿?');
}

/**
 * Cuenta el evento en palabras en lugar de mostrar el `detalle` en JSON (ux-ui.md, sección 10).
 * `persona(id)` lo pone quien compone (la página): esta feature no conoce la de usuarios.
 */
export function DescripcionEvento({
    evento,
    persona,
}: {
    evento: EntradaAuditoria;
    persona: (id: number) => ReactNode;
}) {
    const actor = evento.actor_id !== null ? persona(evento.actor_id) : 'Alguien sin sesión';
    const objetivo = evento.objetivo_id !== null ? persona(evento.objetivo_id) : 'una cuenta';
    const d = evento.detalle;

    switch (evento.accion) {
        case 'registro':
            return <>{actor} creó su cuenta.</>;
        case 'login_exitoso':
            return <>{actor} inició sesión.</>;
        case 'login_fallido':
            return (
                <>
                    Inicio de sesión fallido
                    {evento.objetivo_id !== null ? <> en la cuenta de {objetivo}</> : null}:{' '}
                    {texto(d.motivo) === 'usuario_inexistente'
                        ? 'el correo no está registrado'
                        : 'contraseña incorrecta'}
                    .
                </>
            );
        case 'refresh_reuso_detectado':
            return (
                <>
                    Se reutilizó una sesión ya usada de {objetivo}: posible robo de sesión. Se cerró
                    esa sesión.
                </>
            );
        case 'logout':
            return <>{actor} cerró sesión.</>;
        case 'logout_todo':
            return <>{actor} cerró sesión en todos sus dispositivos.</>;
        case 'rol_cambiado':
            return (
                <>
                    {actor} cambió el rol de {objetivo} de {rol(d.de)} a {rol(d.a)}.
                </>
            );
        case 'password_cambiada': {
            const cerradas = typeof d.sesiones_cerradas === 'number' ? d.sesiones_cerradas : 0;
            return (
                <>
                    {actor} cambió su contraseña
                    {cerradas > 0
                        ? ` y se cerraron ${cerradas} ${cerradas === 1 ? 'sesión' : 'sesiones'}`
                        : ''}
                    .
                </>
            );
        }
        case 'usuario_eliminado':
            return d.autoeliminado === true ? (
                <>{actor} eliminó su cuenta.</>
            ) : (
                <>
                    {actor} eliminó la cuenta de {objetivo}.
                </>
            );
        case 'resena_eliminada':
            return (
                <>
                    {actor} eliminó una reseña de {objetivo}
                    {typeof d.libroId === 'number' ? ` (libro #${d.libroId})` : ''}.
                </>
            );
        default: {
            // Si la API agrega una acción, typecheck falla aquí en vez de mostrar la fila vacía.
            const sinCubrir: never = evento.accion;
            return <>Acción desconocida: {String(sinCubrir)}.</>;
        }
    }
}
