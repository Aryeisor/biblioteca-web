'use client';

import type { ReactNode } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { useUsuarioActual } from '@/shared/auth/requiere-sesion';
import { useHidratado } from '@/shared/lib/use-hidratado';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { useFavoritosRecientes } from '../queries';

interface Props {
    /** Cómo se dibujan los libros. Lo pasa la página: la fila es de otra feature. */
    children: (libros: Libro[]) => ReactNode;
    cargando: ReactNode;
}

/** Mis últimos favoritos, para el inicio. Sin sesión o sin favoritos no ocupa lugar. */
export function FavoritosRecientes(props: Props) {
    const usuario = useUsuarioActual();
    const hidratado = useHidratado();
    if (!hidratado || !usuario) return null;
    return <Recientes {...props} usuarioId={usuario.id} />;
}

function Recientes({ children, cargando, usuarioId }: Props & { usuarioId: number }) {
    const favoritos = useFavoritosRecientes(usuarioId);

    if (favoritos.isPending) return cargando;
    // Solo si falló la primera lectura: si falla una relectura, se conservan los libros que ya hay.
    if (favoritos.isLoadingError) {
        return (
            <div className="flex flex-col items-start gap-3">
                <Aviso tipo="error">
                    No pudimos cargar tus favoritos. {mensajeError(favoritos.error)}
                </Aviso>
                <Boton variante="secundario" onClick={() => void favoritos.refetch()}>
                    Reintentar
                </Boton>
            </div>
        );
    }
    return favoritos.data.data.length > 0 ? children(favoritos.data.data) : null;
}
