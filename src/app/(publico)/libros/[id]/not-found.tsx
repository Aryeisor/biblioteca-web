import { NoEncontrado } from '@/shared/ui/no-encontrado';

export default function LibroNoEncontrado() {
    return (
        <NoEncontrado
            titulo="No encontramos este libro"
            texto="Puede que ya no esté en el catálogo."
            enlace="Volver al catálogo"
        />
    );
}
