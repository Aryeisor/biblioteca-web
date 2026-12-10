import type { Metadata } from 'next';
import { PerfilUsuario } from '@/features/perfil/components/perfil-usuario';

export const metadata: Metadata = { title: 'Mi perfil' };

export default function PaginaPerfil() {
    return (
        <div className="mx-auto flex max-w-2xl flex-col gap-6">
            <h1 className="text-[2rem] font-semibold sm:text-[2.5rem]">Mi perfil</h1>
            <PerfilUsuario />
        </div>
    );
}
