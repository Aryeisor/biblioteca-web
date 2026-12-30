import {
    BookOpen,
    CalendarX2,
    ClipboardList,
    PenLine,
    ScrollText,
    Tag,
    Users,
    type LucideIcon,
} from 'lucide-react';
import type { Rol } from '@/shared/api/tipos';
import { puede, type Accion } from '@/shared/auth/permisos';

/**
 * Secciones del panel de gestión. Cada una declara la acción que exige (permisos.ts): el panel
 * muestra a cada rol solo lo suyo. El administrador ve todas; el bibliotecario, las de personal.
 * Se agregan aquí a medida que se construyen (Mostrador, Vencidos, Libros, Autores, Géneros, Auditoría).
 */
export const SECCIONES_PANEL: readonly {
    href: string;
    etiqueta: string;
    descripcion: string;
    icono: LucideIcon;
    accion: Accion;
}[] = [
    {
        href: '/panel/mostrador',
        etiqueta: 'Mostrador',
        descripcion: 'Atiende a un lector: devuelve y presta libros.',
        icono: ClipboardList,
        accion: 'prestar_a_otros',
    },
    {
        href: '/panel/vencidos',
        etiqueta: 'Vencidos',
        descripcion: 'Revisa quién tiene libros sin devolver a tiempo.',
        icono: CalendarX2,
        accion: 'ver_todos_los_prestamos',
    },
    {
        href: '/panel/libros',
        etiqueta: 'Libros',
        descripcion: 'Agrega, corrige y ajusta ejemplares.',
        icono: BookOpen,
        accion: 'gestionar_catalogo',
    },
    {
        href: '/panel/autores',
        etiqueta: 'Autores',
        descripcion: 'Agrega y corrige los autores del catálogo.',
        icono: PenLine,
        accion: 'gestionar_catalogo',
    },
    {
        href: '/panel/generos',
        etiqueta: 'Géneros',
        descripcion: 'Agrega y renombra los géneros del catálogo.',
        icono: Tag,
        accion: 'gestionar_catalogo',
    },
    {
        href: '/panel/usuarios',
        etiqueta: 'Usuarios',
        descripcion: 'Busca personas y cambia su rol.',
        icono: Users,
        accion: 'cambiar_rol',
    },
    {
        href: '/panel/auditoria',
        etiqueta: 'Auditoría',
        descripcion: 'Quién hizo qué y cuándo.',
        icono: ScrollText,
        accion: 'ver_auditoria',
    },
];

export function seccionesPara(rol: Rol | null | undefined) {
    return SECCIONES_PANEL.filter((seccion) => puede(rol, seccion.accion));
}
