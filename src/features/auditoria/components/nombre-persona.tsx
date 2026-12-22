/**
 * Nombre de una persona tal como lo manda la API en el evento.
 * `null` con id: la cuenta ya no existe (la auditoría conserva el id, no la persona).
 */
export function NombrePersona({ id, nombre }: { id: number; nombre: string | null }) {
    if (nombre === null) {
        return <span className="text-muted-foreground">una cuenta eliminada (#{id})</span>;
    }
    return <strong className="font-semibold">{nombre}</strong>;
}
