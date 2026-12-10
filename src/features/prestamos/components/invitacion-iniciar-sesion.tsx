import { BookMarked } from 'lucide-react';
import Link from 'next/link';
import { estilosBoton } from '@/shared/ui/boton';

/**
 * Lo que ve quien no ha iniciado sesión en el detalle de un libro con ejemplares: explica qué
 * gana (pedirlo prestado) antes de pedirle que entre. Un solo botón relleno: la acción principal.
 */
export function InvitacionIniciarSesion({ libroId }: { libroId: number }) {
    const volverA = encodeURIComponent(`/libros/${libroId}`);

    return (
        <section
            aria-labelledby="titulo-invitacion"
            className="flex max-w-md flex-col gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground"
        >
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-secondary text-primary">
                    <BookMarked aria-hidden className="size-4" />
                </span>
                Para lectores con cuenta
            </p>
            <div>
                <h2 id="titulo-invitacion" className="font-sans text-base font-semibold">
                    Inicia sesión para pedir este libro.
                </h2>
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
        </section>
    );
}
