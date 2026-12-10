import type { Metadata } from 'next';
import { Fraunces, Geist, Geist_Mono } from 'next/font/google';
import { Encabezado } from '@/shared/ui/encabezado';
import { ProveedorConsultas } from '@/shared/api/proveedor-consultas';
import { SesionProvider } from '@/shared/auth/sesion';
import { ScriptTema } from '@/shared/tema/script-tema';
import { SeguirTemaDelSistema } from '@/shared/tema/seguir-sistema';
import { Pie } from '@/shared/ui/pie';
import { SaltarAlContenido } from '@/shared/ui/saltar-al-contenido';
import './globals.css';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const fraunces = Fraunces({
    variable: '--font-fraunces',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

export const metadata: Metadata = {
    title: { default: 'Nexo Literario', template: '%s · Nexo Literario' },
    description: 'Catálogo y préstamos de la biblioteca.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html
            lang="es"
            className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
            // El script del <head> agrega la clase "dark" antes de hidratar.
            suppressHydrationWarning
        >
            <head>
                <ScriptTema />
            </head>
            <body className="flex min-h-full flex-col">
                <SesionProvider>
                    <ProveedorConsultas>
                        <SeguirTemaDelSistema />
                        <SaltarAlContenido />
                        <Encabezado />
                        <main
                            id="contenido"
                            tabIndex={-1}
                            className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 focus-visible:shadow-none"
                        >
                            {children}
                        </main>
                        <Pie />
                    </ProveedorConsultas>
                </SesionProvider>
            </body>
        </html>
    );
}
