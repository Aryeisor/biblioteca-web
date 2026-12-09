import type { Metadata } from 'next';
import Link from 'next/link';
import { FormularioRegistro } from '@/features/auth/components/formulario-registro';

export const metadata: Metadata = { title: 'Crear cuenta' };

export default function PaginaRegistro() {
    return (
        <div className="mx-auto flex max-w-md flex-col gap-6">
            <h1 className="text-[2rem] font-semibold">Crear cuenta</h1>
            <FormularioRegistro />
            <p>
                ¿Ya tienes cuenta? <Link href="/login">Iniciar sesión</Link>
            </p>
        </div>
    );
}
