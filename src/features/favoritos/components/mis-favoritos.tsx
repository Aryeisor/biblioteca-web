'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { Libro } from '@/shared/api/tipos';
import { ComprobandoSesion, useUsuarioActual } from '@/shared/auth/requiere-sesion';
import { hrefBusqueda, leerBusqueda } from '@/shared/lib/filtros-busqueda';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { Paginacion } from '@/shared/ui/paginacion';
import { useMisFavoritos, useTotalFavoritos } from '../queries';

const BASE = '/favoritos';

interface Props {
    /** Cómo se dibujan los libros. Lo pasa la página: la tarjeta es de otra feature. */
    children: (libros: Libro[]) => ReactNode;
    /** Lo que se ve mientras cargan, con la misma forma. */
    cargando: ReactNode;
}

export function MisFavoritos(props: Props) {
    const usuario = useUsuarioActual();
    if (!usuario) return <ComprobandoSesion />;
    return <Lista {...props} usuarioId={usuario.id} />;
}

function Lista({ children, cargando, usuarioId }: Props & { usuarioId: number }) {
    const filtros = leerBusqueda(useSearchParams());
    const favoritos = useMisFavoritos(usuarioId, filtros.pagina);
    const { data: total } = useTotalFavoritos(usuarioId);

    if (favoritos.isPending) return cargando;

    if (favoritos.isError) {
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

    const { data: libros, paginacion } = favoritos.data;

    if (paginacion.total === 0) {
        return (
            <EstadoVacio titulo="Aún no tienes favoritos">
                Toca el corazón de un libro para guardarlo aquí. <Link href="/">Ver catálogo</Link>
            </EstadoVacio>
        );
    }

    if (libros.length === 0) {
        return (
            <EstadoVacio titulo="Esta página no tiene libros">
                <Link href={BASE}>Volver a la primera página</Link>
            </EstadoVacio>
        );
    }

    return (
        <div aria-busy={favoritos.isPlaceholderData}>
            {/* El total sale de los ids, no de la lista: baja en cuanto se quita un corazón. */}
            <p role="status" className="mb-4">
                {pluralizar(total ?? paginacion.total, 'libro guardado', 'libros guardados')}
            </p>
            {children(libros)}
            <Paginacion
                pagina={paginacion.pagina}
                totalPaginas={paginacion.totalPaginas}
                hrefPagina={(pagina) => hrefBusqueda(BASE, filtros, { pagina })}
            />
        </div>
    );
}
