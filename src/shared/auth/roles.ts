import type { Rol } from '@/shared/api/tipos';

/** Vocabulario fijo de ux-ui.md: los roles se muestran así, siempre con mayúscula inicial. */
export const ETIQUETA_ROL: Record<Rol, string> = {
    lector: 'Lector',
    bibliotecario: 'Bibliotecario',
    admin: 'Administrador',
};
