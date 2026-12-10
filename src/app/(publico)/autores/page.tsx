import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BarraAutores } from '@/features/autores/components/barra-autores';
import { ListaAutores } from '@/features/autores/components/lista-autores';
import { Esqueleto } from '@/shared/ui/esqueleto';

export const metadata: Metadata = { title: 'Autores' };

export default function PaginaAutores({ searchParams }: PageProps<'/autores'>) {
    return (
        <>
            <h1 className="mb-6 text-[2rem] font-semibold sm:text-[2.5rem]">Autores</h1>
            <Suspense fallback={<Esqueleto className="mb-6 h-[4.5rem] w-full max-w-xl" />}>
                <BarraAutores />
            </Suspense>
            <Suspense
                fallback={
                    <div role="status">
                        <span className="sr-only">Cargando autores</span>
                        <ul aria-hidden className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 6 }, (_, i) => (
                                <li
                                    key={i}
                                    className="flex items-center gap-4 rounded-lg border border-border bg-card p-4"
                                >
                                    <Esqueleto className="size-12 shrink-0 rounded-full" />
                                    <div className="flex flex-1 flex-col gap-2">
                                        <Esqueleto className="h-5 w-2/3" />
                                        <Esqueleto className="h-4 w-1/3" />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                }
            >
                <ListaAutores searchParams={searchParams} />
            </Suspense>
        </>
    );
}
