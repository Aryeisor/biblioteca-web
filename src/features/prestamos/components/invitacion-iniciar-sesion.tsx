import Link from 'next/link';
import { estilosBoton } from '@/shared/ui/boton';

/**
 * Lo que ve quien no ha iniciado sesión en el detalle de un libro con ejemplares: explica qué
 * gana (pedirlo prestado) antes de pedirle que entre. Un solo botón relleno: la acción principal.
 */
export function InvitacionIniciarSesion({ libroId }: { libroId: number }) {
    const volverA = encodeURIComponent(`/libros/${libroId}`);

    return (
        <div className="flex flex-col gap-4">
            <div>
                <p className="font-semibold">Inicia sesión para pedir este libro.</p>
                <p className="text-muted-foreground">
                    Si aún no tienes cuenta, créala en un minuto: es gratis.
                </p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Link
                    href={`/login?volverA=${volverA}`}
                    className={estilosBoton({ variante: 'primario' })}
                >
                    Iniciar sesión
                </Link>
                <Link href="/registro" className={estilosBoton({ variante: 'secundario' })}>
                    Crear cuenta
                </Link>
            </div>
        </div>
    );
}
