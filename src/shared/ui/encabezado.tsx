import Link from 'next/link';

export function Encabezado() {
    return (
        <header className="border-b border-black/10 dark:border-white/15">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                <Link href="/" className="font-semibold">
                    Nexo Literario
                </Link>
                <nav aria-label="Principal">
                    <ul className="flex gap-4">
                        <li>
                            <Link href="/">Catálogo</Link>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
}
