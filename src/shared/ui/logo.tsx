interface Props {
    className?: string;
}

/**
 * Símbolo de Nexo Literario. Es decorativo: siempre va junto al nombre escrito, que es lo que lee
 * el lector de pantalla. El mismo dibujo está en src/app/icon.svg.
 */
export function Logo({ className }: Props) {
    return (
        <svg aria-hidden viewBox="0 0 32 32" className={className}>
            <rect x="4.25" y="4" width="6.75" height="24" rx="1.75" className="fill-primary" />
            <rect x="21" y="4" width="6.75" height="24" rx="1.75" className="fill-primary" />
            <path d="M11.75 4v9.5L20.25 28v-9.5z" className="fill-logo-acento" />
        </svg>
    );
}
