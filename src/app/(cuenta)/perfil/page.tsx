import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PerfilUsuario } from '@/features/perfil/components/perfil-usuario';
import { ComprobandoSesion } from '@/shared/auth/requiere-sesion';

export const metadata: Metadata = { title: 'Mi perfil' };

export default function PaginaPerfil() {
    return (
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
            <h1 className="text-[2rem] font-semibold sm:text-[2.5rem]">Mi perfil</h1>
            {/* Lee ?seccion= en el navegador (useSearchParams): necesita Suspense. */}
            <Suspense fallback={<ComprobandoSesion />}>
                <PerfilUsuario />
            </Suspense>
        </div>
    );
}
