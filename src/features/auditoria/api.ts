import { pedir } from '@/shared/api/cliente';
import { query } from '@/shared/api/nucleo';
import type { FiltroAuditoria, PaginaAuditoria } from '@/shared/api/tipos';

export function listarAuditoria(filtro: FiltroAuditoria): Promise<PaginaAuditoria> {
    return pedir<PaginaAuditoria>(`/auditoria${query(filtro)}`);
}
