import { connection } from 'next/server';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { pluralizar } from '@/shared/lib/plural';
import { listarLibros } from '../api.servidor';
import { ListaLibros } from './lista-libros';

const LIMITE = 20;

export async function CatalogoLibros() {
    // La API no existe al compilar (ni en el CI): el catálogo se pide al recibir la petición.
    // En F4 esto lo reemplaza leer `searchParams`, que también es dato de la petición.
    await connection();

    const { data: libros, paginacion } = await listarLibros({ pagina: 1, limite: LIMITE });

    if (libros.length === 0) {
        return <EstadoVacio titulo="Aún no hay libros en el catálogo">Vuelve pronto.</EstadoVacio>;
    }

    return (
        <>
            <p className="mb-4">
                {libros.length < paginacion.total
                    ? `Mostrando ${libros.length} de ${pluralizar(paginacion.total, 'libro', 'libros')}`
                    : pluralizar(paginacion.total, 'libro', 'libros')}
            </p>
            <ListaLibros libros={libros} />
        </>
    );
}
