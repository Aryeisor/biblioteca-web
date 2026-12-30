import type { Metadata, ResolvedMetadata } from 'next';
import type { LibroDetalle } from '@/shared/api/tipos';

const MAX_DESCRIPCION = 160;

/** Una sola línea y sin cortar palabras: los buscadores y los chats muestran una o dos líneas. */
export function resumir(texto: string, maximo = MAX_DESCRIPCION): string {
    const linea = texto.replace(/\s+/g, ' ').trim();
    if (linea.length <= maximo) return linea;
    const corte = linea.slice(0, maximo); // deja sitio para «…» al quitar la última palabra
    const espacio = corte.lastIndexOf(' ');
    return `${(espacio > 0 ? corte.slice(0, espacio) : corte.slice(0, -1)).replace(/[\s,;:.]+$/, '')}…`;
}

/**
 * Lo que ven los buscadores y la vista previa al compartir el enlace de un libro.
 *
 * `general` es el openGraph de layout.tsx. Next no los mezcla: el de la página reemplaza entero al
 * del layout, también su imagen. Por eso se parte de él.
 */
export function metadatosDeLibro(
    libro: LibroDetalle,
    general: ResolvedMetadata['openGraph'],
): Metadata {
    const autoria = `De ${libro.autor}.`;
    const description = resumir(libro.descripcion ? `${autoria} ${libro.descripcion}` : autoria);
    const { portada } = libro;

    return {
        title: libro.titulo,
        description,
        openGraph: {
            ...general,
            type: 'book',
            title: libro.titulo,
            description,
            url: `/libros/${libro.id}`,
            ...(portada
                ? { images: { url: portada.grande, alt: `Portada de «${libro.titulo}»` } }
                : {}),
        },
        // Una portada es vertical: la tarjeta grande de X le recortaría la mitad.
        ...(portada ? { twitter: { card: 'summary' } } : {}),
    };
}
