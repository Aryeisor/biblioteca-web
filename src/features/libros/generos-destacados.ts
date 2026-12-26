import type { GeneroConLibros, Libro } from '@/shared/api/tipos';

/**
 * Los géneros que más se repiten entre los libros más leídos; si faltan, se completa con la lista
 * general. Así el inicio cambia con los gustos de los lectores, sin elegir géneros a mano. Uno con
 * menos de `minimo` libros no cuenta: ocuparía el lugar de otro que sí puede tener fila.
 */
export function generosDestacados(
    populares: Libro[],
    todos: GeneroConLibros[],
    cuantos: number,
    minimo: number,
): GeneroConLibros[] {
    const veces = new Map<number, number>();
    for (const { id } of populares.flatMap((libro) => libro.generos)) {
        veces.set(id, (veces.get(id) ?? 0) + 1);
    }
    // toSorted es estable: con el mismo número de veces se conserva el orden de la lista.
    return todos
        .filter((genero) => genero.libros_count >= minimo)
        .toSorted((a, b) => (veces.get(b.id) ?? 0) - (veces.get(a.id) ?? 0))
        .slice(0, cuantos);
}

/**
 * Hasta `cuantos` libros por grupo, sin repetir ninguno entre grupos ni los de `yaMostrados`.
 * Un libro con varios géneros queda en el primero que lo tiene.
 */
export function repartirSinRepetir(
    grupos: Libro[][],
    yaMostrados: Libro[],
    cuantos: number,
): Libro[][] {
    const usados = new Set(yaMostrados.map((libro) => libro.id));
    return grupos.map((libros) => {
        const elegidos = libros.filter((libro) => !usados.has(libro.id)).slice(0, cuantos);
        elegidos.forEach((libro) => usados.add(libro.id));
        return elegidos;
    });
}
