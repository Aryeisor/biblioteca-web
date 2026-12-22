import type { EntradaAuditoria } from '@/shared/api/tipos';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { NombrePersona } from './nombre-persona';

function texto(valor: unknown): string | null {
    return typeof valor === 'string' ? valor : null;
}

function rol(valor: unknown): string {
    const t = texto(valor);
    return t && t in ETIQUETA_ROL ? ETIQUETA_ROL[t as keyof typeof ETIQUETA_ROL] : (t ?? '¿?');
}

/** Cuenta el evento en palabras en lugar de mostrar el `detalle` en JSON (ux-ui.md, sección 10). */
export function DescripcionEvento({ evento }: { evento: EntradaAuditoria }) {
    const actor =
        evento.actor_id !== null ? (
            <NombrePersona id={evento.actor_id} nombre={evento.actor_nombre} />
        ) : (
            'Alguien sin sesión'
        );
    const objetivo =
        evento.objetivo_id !== null ? (
            <NombrePersona id={evento.objetivo_id} nombre={evento.objetivo_nombre} />
        ) : (
            'una cuenta'
        );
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
            // La cuenta eliminada ya no tiene nombre: "una cuenta eliminada" repetido sonaría absurdo.
            if (d.autoeliminado === true) {
                return evento.actor_nombre === null && evento.actor_id !== null ? (
                    <>La cuenta #{evento.actor_id} se eliminó a sí misma.</>
                ) : (
                    <>{actor} eliminó su cuenta.</>
                );
            }
            return evento.objetivo_nombre === null && evento.objetivo_id !== null ? (
                <>
                    {actor} eliminó la cuenta #{evento.objetivo_id}.
                </>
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
