'use client';

import { RegistroAuditoria } from '@/features/auditoria/components/registro-auditoria';
import { NombreUsuario } from '@/features/usuarios/components/nombre-usuario';

/** La página compone dos features: auditoría muestra los eventos, usuarios pone los nombres. */
export function RegistroConNombres() {
    return <RegistroAuditoria persona={(id) => <NombreUsuario id={id} />} />;
}
