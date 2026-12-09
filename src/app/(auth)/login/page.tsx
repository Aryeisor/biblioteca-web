import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { FormularioLogin } from '@/features/auth/components/formulario-login';

export const metadata: Metadata = { title: 'Iniciar sesión' };

export default function PaginaLogin() {
    return (
        <div className="mx-auto flex max-w-md flex-col gap-6">
            <h1 className="text-[2rem] font-semibold">Iniciar sesión</h1>
            {/* El formulario lee ?volverA= (dato de la petición): va dentro de <Suspense>. */}
            <Suspense>
                <FormularioLogin />
            </Suspense>
            <p>
                ¿Aún no tienes cuenta? <Link href="/registro">Crear cuenta</Link>
            </p>
        </div>
    );
}
