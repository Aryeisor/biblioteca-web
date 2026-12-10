import type { Metadata } from 'next';
import { InicioPanel } from '@/shared/ui/inicio-panel';

export const metadata: Metadata = { title: 'Panel de gestión' };

export default function PaginaPanel() {
    return <InicioPanel />;
}
