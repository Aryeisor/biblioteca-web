'use client';

import { ArrowLeftRight } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLayoutEffect, useState } from 'react';
import { refrescarLibros } from '@/features/libros/acciones';
import { BuscadorLibros } from '@/features/libros/components/buscador-libros';
import { BotonPrestarA } from '@/features/prestamos/components/boton-prestar-a';
import { PrestamosDelLector } from '@/features/prestamos/components/prestamos-del-lector';
import { BuscadorLectores } from '@/features/usuarios/components/buscador-lectores';
import { useUsuario } from '@/features/usuarios/queries';
import { mensajeError } from '@/shared/api/errores';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { ETIQUETA_ROL } from '@/shared/auth/roles';
import { usePermiso } from '@/shared/auth/use-permiso';
import { iniciales } from '@/shared/lib/iniciales';
import { Aviso, type TipoAviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { SinAcceso } from '@/shared/ui/sin-acceso';

function leerId(valor: string | null): number | null {
    if (!valor || !/^\d+$/.test(valor)) return null;
    const id = Number(valor);
    return id >= 1 && id <= 2_147_483_647 ? id : null;
}

/**
 * Mostrador (ux-ui.md, sección 10): 1) buscar lector, 2) sus préstamos con "Devolver",
 * 3) buscar libro y "Prestar". La página compone tres features (usuarios, préstamos, libros);
 * ninguna importa a otra. La persona atendida vive en la URL (?usuario=12).
 */
export function Mostrador() {
    const permiso = usePermiso('prestar_a_otros');
    const router = useRouter();
    const usuarioId = leerId(useSearchParams().get('usuario'));
    const lector = useUsuario(permiso.estado === 'permitido' ? usuarioId : null);
    const [avisoPrestamo, setAvisoPrestamo] = useState<{
        tipo: TipoAviso;
        texto: string;
    } | null>(null);

    // La página puede quedar oculta (<Activity>) y volver con otra persona: el aviso era de la anterior.
    useLayoutEffect(() => () => setAvisoPrestamo(null), []);

    if (permiso.estado === 'cargando') return <ComprobandoSesion />;
    if (permiso.estado === 'denegado') return <SinAcceso />;

    const atender = (id: number | null) => {
        setAvisoPrestamo(null);
        router.replace(id ? `/panel/mostrador?usuario=${id}` : '/panel/mostrador', {
            scroll: false,
        });
    };

    return (
        <section aria-labelledby="titulo-mostrador" className="flex flex-col gap-6">
            <div>
                <h2 id="titulo-mostrador" className="text-2xl font-semibold">
                    Mostrador
                </h2>
                <p className="text-muted-foreground">
                    Atiende a un lector: devuelve sus libros o préstale uno nuevo.
                </p>
            </div>

            {usuarioId === null ? (
                <BuscadorLectores alElegir={(usuario) => atender(usuario.id)} />
            ) : lector.isPending ? (
                <Esqueleto className="h-20 w-full" />
            ) : lector.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar a la persona. {mensajeError(lector.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => atender(null)}>
                        Buscar otro lector
                    </Boton>
                </div>
            ) : (
                <>
                    {/* Ficha de la persona atendida. */}
                    <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground">
                        <span
                            aria-hidden
                            className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-avatar font-titulo text-lg font-semibold text-avatar-foreground"
                        >
                            {iniciales(lector.data.nombre)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm text-muted-foreground">Atendiendo a</p>
                            <p className="truncate text-lg font-semibold">{lector.data.nombre}</p>
                            <p className="truncate text-sm text-muted-foreground">
                                {lector.data.email} · {ETIQUETA_ROL[lector.data.rol]}
                            </p>
                        </div>
                        <Boton variante="secundario" onClick={() => atender(null)}>
                            <ArrowLeftRight aria-hidden className="size-4" />
                            Cambiar de lector
                        </Boton>
                    </div>

                    {/* Escritorio: dos paneles. Móvil: uno debajo del otro (pasos). */}
                    <div className="grid gap-8 lg:grid-cols-2">
                        <PrestamosDelLector
                            usuario={lector.data}
                            alCambiarStock={refrescarLibros}
                        />
                        <section aria-labelledby="titulo-prestar" className="flex flex-col gap-4">
                            <h3 id="titulo-prestar" className="text-xl font-semibold">
                                Prestar a {lector.data.nombre}
                            </h3>
                            {avisoPrestamo ? (
                                <Aviso tipo={avisoPrestamo.tipo}>{avisoPrestamo.texto}</Aviso>
                            ) : null}
                            <BuscadorLibros
                                accion={(libro) => (
                                    <BotonPrestarA
                                        usuario={lector.data}
                                        libro={libro}
                                        alCambiarStock={refrescarLibros}
                                        alTerminar={setAvisoPrestamo}
                                    />
                                )}
                            />
                        </section>
                    </div>
                </>
            )}
        </section>
    );
}
