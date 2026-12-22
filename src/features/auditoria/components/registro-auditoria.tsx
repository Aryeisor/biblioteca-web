'use client';

import { X, ShieldAlert } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useId, useMemo, useTransition } from 'react';
import { mensajeError } from '@/shared/api/errores';
import type { AccionAuditoria } from '@/shared/api/tipos';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';
import { usePermiso } from '@/shared/auth/use-permiso';
import { Selector } from '@/shared/forms/selector';
import { cn } from '@/shared/lib/cn';
import { formatearFechaHora } from '@/shared/lib/fechas';
import { pluralizar } from '@/shared/lib/plural';
import { Aviso } from '@/shared/ui/aviso';
import { Boton } from '@/shared/ui/boton';
import { Esqueleto } from '@/shared/ui/esqueleto';
import { EstadoVacio } from '@/shared/ui/estado-vacio';
import { SinAcceso } from '@/shared/ui/sin-acceso';
import { ACCIONES, TONOS } from '../acciones-auditoria';
import { useAuditoria, type FiltrosAuditoria } from '../queries';
import { DescripcionEvento } from './descripcion-evento';
import { NombrePersona } from './nombre-persona';

const BASE = '/panel/auditoria';

/** Node guarda las IPv4 como IPv6 "mapeadas" (::ffff:172.20.0.1): mostramos solo la IPv4. */
function ipLegible(ip: string): string {
    return ip.startsWith('::ffff:') ? ip.slice(7) : ip;
}

const ACCION_DESCONOCIDA = {
    icono: ShieldAlert,
    tono: 'neutral',
    etiqueta: 'Acción desconocida',
} as const;

const OPCIONES_ACCION = [
    { valor: 'todas', etiqueta: 'Todas las acciones' },
    ...Object.entries(ACCIONES).map(([valor, { etiqueta, icono }]) => ({ valor, etiqueta, icono })),
];

function leerFiltros(params: URLSearchParams): FiltrosAuditoria {
    const accion = params.get('accion');
    const actor = params.get('actorId');
    const actorId = actor && /^\d+$/.test(actor) ? Number(actor) : null;
    return {
        accion: accion && accion in ACCIONES ? (accion as AccionAuditoria) : null,
        actorId: actorId && actorId <= 2_147_483_647 ? actorId : null,
    };
}

function href(f: FiltrosAuditoria): string {
    const consulta = new URLSearchParams();
    if (f.accion) consulta.set('accion', f.accion);
    if (f.actorId) consulta.set('actorId', String(f.actorId));
    const texto = consulta.toString();
    return texto ? `${BASE}?${texto}` : BASE;
}

/**
 * Del filtro solo tenemos el id de la URL: el nombre sale del primer evento de la lista.
 * `undefined` es "todavía no sé" (cargando o sin eventos); `null`, "la cuenta ya no existe".
 */
function NombrePersonaFiltrada({ id, nombre }: { id: number; nombre: string | null | undefined }) {
    if (nombre === undefined) return <>el usuario #{id}</>;
    return <NombrePersona id={id} nombre={nombre} />;
}

export function RegistroAuditoria() {
    const permiso = usePermiso('ver_auditoria');
    const router = useRouter();
    const parametros = useSearchParams();
    const filtros = useMemo(() => leerFiltros(parametros), [parametros]);
    const [, iniciarTransicion] = useTransition();
    const id = useId();
    const eventos = useAuditoria(filtros, permiso.estado === 'permitido');

    if (permiso.estado === 'cargando') return <ComprobandoSesion />;
    if (permiso.estado === 'denegado') return <SinAcceso />;

    const navegar = (cambios: Partial<FiltrosAuditoria>) =>
        iniciarTransicion(() =>
            router.replace(href({ ...filtros, ...cambios }), { scroll: false }),
        );

    const lista = eventos.data?.pages.flatMap((pagina) => pagina.data) ?? [];

    return (
        <section aria-labelledby="titulo-auditoria" className="flex flex-col gap-6">
            <div>
                <h2 id="titulo-auditoria" className="text-2xl font-semibold">
                    Auditoría
                </h2>
                <p className="text-muted-foreground">
                    Quién hizo qué y cuándo: cuentas, sesiones y cambios de rol. Del más reciente al
                    más antiguo.
                </p>
            </div>

            <div className="flex flex-wrap items-end gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={`${id}-accion`} className="font-medium">
                        Acción
                    </label>
                    <Selector
                        id={`${id}-accion`}
                        valor={filtros.accion ?? 'todas'}
                        opciones={OPCIONES_ACCION}
                        alCambiar={(valor) =>
                            navegar({
                                accion: valor === 'todas' ? null : (valor as AccionAuditoria),
                            })
                        }
                        className="sm:w-72"
                    />
                </div>
                {filtros.actorId !== null ? (
                    <p className="inline-flex min-h-11 items-center gap-2 rounded-md bg-secondary px-3 text-sm">
                        <span>
                            Acciones de{' '}
                            <NombrePersonaFiltrada
                                id={filtros.actorId}
                                nombre={lista[0]?.actor_nombre}
                            />
                        </span>
                        <button
                            type="button"
                            onClick={() => navegar({ actorId: null })}
                            className="inline-flex size-8 items-center justify-center rounded-sm hover:bg-muted"
                        >
                            <X aria-hidden className="size-4" />
                            <span className="sr-only">Quitar el filtro por persona</span>
                        </button>
                    </p>
                ) : null}
            </div>

            {eventos.isPending ? (
                <div role="status" className="flex flex-col gap-3">
                    <span className="sr-only">Cargando la actividad</span>
                    {Array.from({ length: 4 }, (_, i) => (
                        <Esqueleto key={i} className="h-16 w-full" />
                    ))}
                </div>
            ) : eventos.isError ? (
                <div className="flex flex-col items-start gap-3">
                    <Aviso tipo="error">
                        No pudimos cargar la actividad. {mensajeError(eventos.error)}
                    </Aviso>
                    <Boton variante="secundario" onClick={() => void eventos.refetch()}>
                        Reintentar
                    </Boton>
                </div>
            ) : lista.length === 0 ? (
                <EstadoVacio
                    titulo={
                        filtros.accion || filtros.actorId
                            ? 'No hay actividad con ese filtro'
                            : 'Aún no hay actividad registrada'
                    }
                >
                    {filtros.accion || filtros.actorId
                        ? 'Prueba con otra acción o quita el filtro.'
                        : 'Los eventos aparecerán aquí.'}
                </EstadoVacio>
            ) : (
                <>
                    {/* Línea de tiempo: una lista ordenada (del más reciente al más antiguo). */}
                    <ol className="flex flex-col">
                        {lista.map((evento) => {
                            // La API puede ir por delante del frontend: una acción nueva no tumba la pantalla.
                            const {
                                icono: Icono,
                                tono,
                                etiqueta,
                            } = ACCIONES[evento.accion] ?? ACCION_DESCONOCIDA;
                            return (
                                <li key={evento.id} className="relative flex gap-4 pb-6 last:pb-0">
                                    {/* Línea vertical que une los eventos (decorativa). */}
                                    <span
                                        aria-hidden
                                        className="absolute top-10 bottom-0 left-5 w-px bg-border"
                                    />
                                    <span
                                        aria-hidden
                                        className={cn(
                                            'relative inline-flex size-10 shrink-0 items-center justify-center rounded-full',
                                            TONOS[tono],
                                        )}
                                    >
                                        <Icono className="size-5" />
                                    </span>
                                    <div className="min-w-0 flex-1 rounded-lg border border-border bg-card p-3 text-card-foreground">
                                        <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                            <span className="text-sm font-medium text-muted-foreground">
                                                {etiqueta}
                                            </span>
                                            <time
                                                dateTime={evento.creado_en}
                                                className="text-sm text-muted-foreground"
                                            >
                                                {formatearFechaHora(evento.creado_en)}
                                            </time>
                                        </p>
                                        <p className="mt-1">
                                            <DescripcionEvento evento={evento} />
                                        </p>
                                        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                            {evento.ip ? (
                                                <span className="font-mono">
                                                    IP {ipLegible(evento.ip)}
                                                </span>
                                            ) : null}
                                            {evento.request_id ? (
                                                <span className="font-mono">
                                                    Ref. {evento.request_id.slice(0, 8)}
                                                </span>
                                            ) : null}
                                            {evento.actor_id !== null &&
                                            filtros.actorId !== evento.actor_id ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navegar({ actorId: evento.actor_id })
                                                    }
                                                    className="min-h-8 underline underline-offset-2 hover:text-foreground"
                                                >
                                                    Ver solo sus acciones
                                                </button>
                                            ) : null}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>

                    <p role="status" className="sr-only">
                        Mostrando {pluralizar(lista.length, 'evento', 'eventos')}
                    </p>

                    {eventos.hasNextPage ? (
                        <Boton
                            variante="secundario"
                            className="self-center"
                            cargando={eventos.isFetchingNextPage}
                            onClick={() => void eventos.fetchNextPage()}
                        >
                            {eventos.isFetchingNextPage ? 'Cargando…' : 'Cargar más'}
                        </Boton>
                    ) : null}
                </>
            )}
        </section>
    );
}
