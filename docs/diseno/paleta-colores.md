# Paleta, tipografía y tokens: Nexo Literario

Identidad visual de `biblioteca-web`. Los valores se generaron con un script (OKLCH, ajustados al gamut sRGB) y **el contraste de cada pareja se midió**: no se estimó a ojo. Si se cambia un color, se vuelve a medir con `docs/diseno/scripts/` (`python paleta.py` y luego `python tokens.py`; debe terminar con `fallos: 0` en los dos modos).

**Historial:** v1 (2026-12-02) paleta inicial. v2 (2026-12-02) botones revisados con el estudiante: secundario solo con borde, anillo de foco de dos capas, y botón Destacado en terracota profunda (claro) y ladrillo (oscuro).

## 1. Concepto: tres sensaciones en una

| Sensación         | De dónde sale                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| Clásica y cálida  | Fondo color **papel** (crema), neutros tintados de cálido, **verde bosque** como primario, títulos con **serifa** |
| Moderna y sobria  | Texto de lectura sin serifa (Geist), mucho aire, tarjetas blancas planas, un solo acento                          |
| Cercana y juvenil | Acento **terracota** vivo, esquinas redondeadas (`0.75rem`, píldoras completas), serifa con carácter (Fraunces)   |

Regla 60-30-10: ~60 % neutros papel, ~30 % superficies y texto, ~10 % color (bosque y terracota). El color se reserva para acciones y estados.

## 2. Escalas (primitivos)

Cada tono tiene 11 pasos. Valores en hex como referencia; en CSS se usan en OKLCH.

| Escala      | 50        | 100       | 200       | 300       | 400       | 500       | 600       | 700       | 800       | 900       | 950       |
| ----------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| `papel`     | `#fbf6ef` | `#f5ece1` | `#e5ddd1` | `#cec6bb` | `#b2a99f` | `#948c82` | `#797268` | `#615a50` | `#4b443b` | `#362f26` | `#1f1b16` |
| `bosque`    | `#e5feee` | `#d2f9e1` | `#b3eecb` | `#8bdcae` | `#5ec28d` | `#35a56f` | `#078955` | `#006d42` | `#025332` | `#013b22` | `#002312` |
| `terracota` | `#fef4f1` | `#fee9e1` | `#ffd3c3` | `#feb295` | `#f98759` | `#db6634` | `#bc4a10` | `#983701` | `#752902` | `#551b00` | `#340d00` |
| `verde`     | `#e7ffe7` | `#d4fad4` | `#b6efb7` | `#91dd93` | `#66c36c` | `#41a64a` | `#1e8a2e` | `#026f1b` | `#015512` | `#013c0b` | `#002404` |
| `ambar`     | `#fff5e8` | `#ffebcf` | `#fed7a1` | `#f8bb61` | `#e29b15` | `#bd7f00` | `#9a6704` | `#7b5100` | `#5e3d00` | `#432b01` | `#291800` |
| `rojo`      | `#fef4f3` | `#fee8e6` | `#fed2cd` | `#ffb0a9` | `#fe7f78` | `#eb514f` | `#ca3134` | `#a71922` | `#840915` | `#60020a` | `#3c0004` |
| `azul`      | `#f1f8fe` | `#e2f0fe` | `#c6e1ff` | `#9cccff` | `#65b0fb` | `#4192df` | `#2176c1` | `#085d9f` | `#01477d` | `#01315a` | `#001c38` |

- `papel`: neutros cálidos (fondos, bordes, texto).
- `bosque`: primario (botones principales, enlaces).
- `terracota`: acento (destacado en modo claro, **anillo de foco**).
- `verde`, `ambar`, `rojo`, `azul`: solo estados. `verde` (éxito) tiene otro matiz que `bosque` y siempre va con texto o icono.
- `ladrillo` (`#a5492b`): **un solo valor**, fuera de las escalas. Es el fondo del botón Destacado en modo oscuro, elegido por el estudiante entre tres opciones renderizadas. No se usa para nada más.

**Regla:** los componentes **nunca** usan primitivos (`bg-bosque-700`), solo tokens semánticos (`bg-primary`). Así el modo oscuro funciona solo y un cambio de marca se hace en un único lugar.

## 3. Tokens semánticos

Se usan **los nombres de variables de shadcn/ui** (`--background`, `--primary`, `--muted`...) para que sus componentes funcionen sin una segunda capa de alias (sin duplicar). Se suman `highlight`, `link`, `border-strong` y los estados `success`, `warning`, `danger`, `info`, `neutral` (cada uno con `-soft` de fondo y `-strong` de texto).

> ⚠️ En shadcn, `accent` **no** es el color de marca: es el fondo suave de hover en menús y listas. El acento de marca (terracota) es `highlight`.

> ⚠️ `highlight` es **solo para rellenos** (el botón Destacado), no para texto. En modo oscuro, `ladrillo` sobre el fondo da solo 2,9:1: sirve como botón con texto claro encima, no como letra.

Bloque listo para `src/app/globals.css` (F2):

```css
@import 'tailwindcss';

@custom-variant dark (&:where(.dark, .dark *));

:root {
  --radius: 0.75rem;
  --background: oklch(0.975 0.011 75); /* papel-50 #fbf6ef */
  --foreground: oklch(0.225 0.011 75); /* papel-950 #1f1b16 */
  --card: oklch(1 0 0); /* blanco #ffffff */
  --card-foreground: oklch(0.225 0.011 75); /* papel-950 #1f1b16 */
  --muted: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --muted-foreground: oklch(0.47 0.018 75); /* papel-700 #615a50 */
  --border: oklch(0.9 0.018 75); /* papel-200 #e5ddd1 */
  --border-strong: oklch(0.83 0.018 75); /* papel-300 #cec6bb */
  --input: oklch(0.645 0.018 75); /* papel-500 #948c82 */
  --primary: oklch(0.47 0.11 158); /* bosque-700 #006d42 */
  --primary-foreground: oklch(0.975 0.011 75); /* papel-50 #fbf6ef */
  --secondary: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --secondary-foreground: oklch(0.225 0.011 75); /* papel-950 #1f1b16 */
  --accent: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --accent-foreground: oklch(0.225 0.011 75); /* papel-950 #1f1b16 */
  --highlight: oklch(0.47 0.141 42); /* terracota-700 #983701 */
  --highlight-foreground: oklch(0.975 0.011 75); /* papel-50 #fbf6ef */
  --link: oklch(0.47 0.11 158); /* bosque-700 #006d42 */
  --ring: oklch(0.555 0.16 42); /* terracota-600 #bc4a10 */
  --destructive: oklch(0.47 0.175 25); /* rojo-700 #a71922 */
  --destructive-foreground: oklch(0.975 0.011 75); /* papel-50 #fbf6ef */
  --success-soft: oklch(0.948 0.064 145); /* verde-100 #d4fad4 */
  --success-strong: oklch(0.39 0.122 145); /* verde-800 #015512 */
  --warning-soft: oklch(0.948 0.042 75); /* ambar-100 #ffebcf */
  --warning-strong: oklch(0.39 0.082 75); /* ambar-800 #5e3d00 */
  --danger-soft: oklch(0.948 0.024 25); /* rojo-100 #fee8e6 */
  --danger-strong: oklch(0.39 0.152 25); /* rojo-800 #840915 */
  --info-soft: oklch(0.948 0.024 250); /* azul-100 #e2f0fe */
  --info-strong: oklch(0.39 0.11 250); /* azul-800 #01477d */
  --neutral-soft: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --neutral-strong: oklch(0.39 0.018 75); /* papel-800 #4b443b */
}

.dark {
  --background: oklch(0.225 0.011 75); /* papel-950 #1f1b16 */
  --foreground: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --card: oklch(0.31 0.018 75); /* papel-900 #362f26 */
  --card-foreground: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --muted: oklch(0.31 0.018 75); /* papel-900 #362f26 */
  --muted-foreground: oklch(0.74 0.018 75); /* papel-400 #b2a99f */
  --border: oklch(0.39 0.018 75); /* papel-800 #4b443b */
  --border-strong: oklch(0.555 0.018 75); /* papel-600 #797268 */
  --input: oklch(0.645 0.018 75); /* papel-500 #948c82 */
  --primary: oklch(0.74 0.123 158); /* bosque-400 #5ec28d */
  --primary-foreground: oklch(0.225 0.011 75); /* papel-950 #1f1b16 */
  --secondary: oklch(0.39 0.018 75); /* papel-800 #4b443b */
  --secondary-foreground: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --accent: oklch(0.39 0.018 75); /* papel-800 #4b443b */
  --accent-foreground: oklch(0.948 0.018 75); /* papel-100 #f5ece1 */
  --highlight: oklch(0.52 0.13 38); /* ladrillo #a5492b */
  --highlight-foreground: oklch(0.975 0.011 75); /* papel-50 #fbf6ef */
  --link: oklch(0.83 0.104 158); /* bosque-300 #8bdcae */
  --ring: oklch(0.83 0.098 42); /* terracota-300 #feb295 */
  --destructive: oklch(0.74 0.156 25); /* rojo-400 #fe7f78 */
  --destructive-foreground: oklch(0.225 0.011 75); /* papel-950 #1f1b16 */
  --success-soft: oklch(0.31 0.096 145); /* verde-900 #013c0b */
  --success-strong: oklch(0.9 0.096 145); /* verde-200 #b6efb7 */
  --warning-soft: oklch(0.31 0.064 75); /* ambar-900 #432b01 */
  --warning-strong: oklch(0.9 0.082 75); /* ambar-200 #fed7a1 */
  --danger-soft: oklch(0.31 0.124 25); /* rojo-900 #60020a */
  --danger-strong: oklch(0.9 0.05 25); /* rojo-200 #fed2cd */
  --info-soft: oklch(0.31 0.087 250); /* azul-900 #01315a */
  --info-strong: oklch(0.9 0.05 250); /* azul-200 #c6e1ff */
  --neutral-soft: oklch(0.39 0.018 75); /* papel-800 #4b443b */
  --neutral-strong: oklch(0.9 0.018 75); /* papel-200 #e5ddd1 */
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-input: var(--input);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-highlight: var(--highlight);
  --color-highlight-foreground: var(--highlight-foreground);
  --color-link: var(--link);
  --color-ring: var(--ring);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-success-soft: var(--success-soft);
  --color-success-strong: var(--success-strong);
  --color-warning-soft: var(--warning-soft);
  --color-warning-strong: var(--warning-strong);
  --color-danger-soft: var(--danger-soft);
  --color-danger-strong: var(--danger-strong);
  --color-info-soft: var(--info-soft);
  --color-info-strong: var(--info-strong);
  --color-neutral-soft: var(--neutral-soft);
  --color-neutral-strong: var(--neutral-strong);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}
```

### Portadas generadas

Un libro sin imagen, o cuya imagen no carga, muestra una portada 2:3 con la inicial del título, con uno de cuatro tonos elegido por `id % 4`. Es decorativa (`alt=""`), pero la inicial cumple contraste de texto igualmente.

| Token       | Claro: fondo / inicial                            | Oscuro: fondo / inicial                           | Contraste claro / oscuro |
| ----------- | ------------------------------------------------- | ------------------------------------------------- | ------------------------ |
| `portada-1` | bosque-100 `#d2f9e1` / bosque-800 `#025332`       | bosque-900 `#013b22` / bosque-200 `#b3eecb`       | 8.04 / 9.70              |
| `portada-2` | terracota-100 `#fee9e1` / terracota-800 `#752902` | terracota-900 `#551b00` / terracota-200 `#ffd3c3` | 8.66 / 9.95              |
| `portada-3` | papel-200 `#e5ddd1` / papel-800 `#4b443b`         | papel-700 `#615a50` / papel-100 `#f5ece1`         | 7.12 / 5.82              |
| `portada-4` | azul-100 `#e2f0fe` / azul-800 `#01477d`           | azul-900 `#01315a` / azul-200 `#c6e1ff`           | 8.25 / 9.83              |

En oscuro, `portada-3` usa papel-700 y no papel-800: sobre la tarjeta (papel-900) el paso 800 casi no se distinguía (1.38:1; ahora 1.94:1). Los valores OKLCH están en `src/app/globals.css`. `tokens.py` aún no mide estos pares: el contraste de la tabla se calculó aparte con la fórmula WCAG.

### Logo

El símbolo son dos lomos (`primary`) unidos por una cinta (`logo-acento`): forman la N. El token es solo para el logo.

| Token         | Claro                   | Oscuro                  | Contraste con `background` claro / oscuro |
| ------------- | ----------------------- | ----------------------- | ----------------------------------------- |
| `logo-acento` | terracota-600 `#bc4a10` | terracota-300 `#feb295` | 4.73 / 9.83                               |

- Son los mismos valores que `ring`, pero en un token propio: un cambio en el anillo de foco no debe cambiar el logo.
- El dibujo vive en dos sitios: `src/shared/ui/logo.tsx` (colores del tema) y `src/app/icon.svg` (colores fijos sobre fondo bosque-700, para que se vea igual en cualquier pestaña). Si cambia uno, cambia el otro y se regeneran `favicon.ico` (16, 32 y 48 px) y `apple-icon.png` (180 px, sin esquinas redondeadas: iOS las recorta).

## 4. Contraste medido (WCAG 2.2 AA)

Mínimos: texto normal **4.5:1**; bordes de inputs, anillo de foco y otros componentes **3:1**. Los valores salen del script, no se escribieron a mano.

| Pareja                                   | Claro | Oscuro |
| ---------------------------------------- | ----- | ------ |
| `foreground` / `background`              | 15.91 | 14.68  |
| `foreground` / `card`                    | 17.12 | 11.31  |
| `muted-foreground` / `background`        | 6.36  | 7.41   |
| `muted-foreground` / `muted`             | 5.87  | 5.71   |
| `primary-foreground` / `primary`         | 6.00  | 7.82   |
| `highlight-foreground` / `highlight`     | 6.76  | 5.43   |
| `link` / `background`                    | 6.00  | 10.56  |
| `destructive-foreground` / `destructive` | 6.96  | 6.94   |
| `input` / `background`                   | 3.07  | 5.18   |
| `input` / `card`                         | 3.30  | 3.99   |
| `ring` / `background`                    | 4.73  | 9.83   |
| `ring` / `card`                          | 5.09  | 7.57   |
| `success-strong` / `success-soft`        | 8.01  | 9.73   |
| `warning-strong` / `warning-soft`        | 8.34  | 9.78   |
| `danger-strong` / `danger-soft`          | 8.84  | 10.13  |
| `info-strong` / `info-soft`              | 8.27  | 9.81   |
| `neutral-strong` / `neutral-soft`        | 8.26  | 7.13   |

Historial de correcciones: en la v1 falló el borde de input sobre tarjeta en oscuro (2.77) y se pasó de `papel-600` a `papel-500`. En la v2 se quitó la pareja `highlight` / `background` (ya no se usa para texto) y el anillo de foco en oscuro pasó a `terracota-300`.

## 5. Botones

### 5.1 Variantes

| Variante    | Clases (tokens)                                                             | Claro: fondo / texto                      | Oscuro: fondo / texto                     | Cuándo                                                           |
| ----------- | --------------------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| Primario    | `bg-primary text-primary-foreground`                                        | `#006d42` / `#fbf6ef`                     | `#5ec28d` / `#1f1b16`                     | La acción principal de la vista (Pedir prestado, Iniciar sesión) |
| Secundario  | `border border-border-strong bg-transparent text-foreground hover:bg-muted` | transparente, borde `#cec6bb` / `#1f1b16` | transparente, borde `#797268` / `#f5ece1` | Acciones de apoyo (Ver detalle, Cancelar)                        |
| Destacado   | `bg-highlight text-highlight-foreground`                                    | `#983701` / `#fbf6ef`                     | `#a5492b` / `#fbf6ef`                     | Una invitación puntual con calidez (por ejemplo, Crear cuenta)   |
| Destructivo | `bg-destructive text-destructive-foreground`                                | `#a71922` / `#fbf6ef`                     | `#fe7f78` / `#1f1b16`                     | Eliminar. **Siempre** abre un diálogo de confirmación            |
| Fantasma    | `bg-transparent hover:bg-muted`                                             | transparente / `#1f1b16`                  | transparente / `#f5ece1`                  | Acciones terciarias y botones de solo icono (con `aria-label`)   |

- **Un solo botón primario por vista.** El Destacado se usa con moderación: a lo sumo uno por pantalla y no junto al primario dentro de la misma tarjeta.
- El secundario lleva solo borde (`border-strong`): sin fondo relleno, para que el primario destaque. El borde no necesita 3:1 porque el control se identifica por su texto (WCAG 1.4.11); el texto sí cumple 4.5:1.
- Etiquetas: verbo primero, 1 a 3 palabras, sin punto final ("Pedir prestado", "Devolver libro").

### 5.2 Estados

| Estado                  | Cómo se ve                                                                                                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reposo                  | Colores de la tabla anterior                                                                                                                                                                       |
| Hover                   | Relleno al 90 % (`hover:bg-primary/90`); el secundario y el fantasma pasan a `muted`. Contraste del texto medido con el relleno al 90 %: mínimo **4.88:1** (primario claro), todos los demás ≥ 5.5 |
| Foco (`:focus-visible`) | Anillo de dos capas (ver 5.3). Solo con teclado, no con clic                                                                                                                                       |
| Pulsado                 | `active:scale-[0.98]`, sin cambio de color                                                                                                                                                         |
| Cargando                | El botón se mantiene con un spinner y el texto en gerundio ("Guardando…"), `aria-busy="true"`, y se ignoran clics repetidos para no duplicar préstamos                                             |
| Deshabilitado           | `disabled:opacity-50`, sin eventos. WCAG exime a los controles deshabilitados del contraste, pero se evita deshabilitar: es mejor dejarlo activo y explicar el motivo al pulsar                    |

### 5.3 Anillo de foco

Un anillo de **dos capas**: un hueco de 2 px del color de la superficie donde está el control y, afuera, 2 px de anillo. El hueco hace que el anillo se vea sobre cualquier botón (el contraste del anillo contra el botón es ~1.1:1, pero contra el hueco pasa de sobra).

```css
:focus-visible {
  outline: none;
  box-shadow:
    0 0 0 2px var(--background),
    0 0 0 4px var(--ring);
}
```

- El hueco usa `--background` en la página y `--card` dentro de una tarjeta. En F2 se resuelve con las utilidades de anillo de Tailwind v4 y se verifica en el navegador.
- Color: `--ring` es terracota (`#bc4a10`) en claro y durazno suave (`#feb295`) en oscuro. Contra el fondo: 4.73 y 9.83.
- Se usa `:focus-visible`, nunca `:focus`: así el anillo aparece con el teclado y no tras un clic de mouse.
- Los campos de texto usan el mismo anillo, y además el borde pasa a `--ring`.

## 6. Estados del dominio

Siempre **píldora suave** (`*-soft` de fondo + `*-strong` de texto) con **texto y icono**: el color nunca es la única señal.

| Estado en la interfaz                                           | Token     | Texto de la píldora      |
| --------------------------------------------------------------- | --------- | ------------------------ |
| Libro con `stock > 0`                                           | `success` | N ejemplares disponibles |
| Libro con `stock === 0`                                         | `neutral` | Agotado                  |
| Préstamo activo (`fecha_devolucion === null`, `vencido: false`) | `info`    | En préstamo              |
| Préstamo con `vencido: true`                                    | `danger`  | Vencido                  |
| Préstamo devuelto                                               | `neutral` | Devuelto                 |
| Cerca del límite de préstamos (queda 1)                         | `warning` | Te queda 1 préstamo      |
| Rol (`lector`, `bibliotecario`, `admin`)                        | `neutral` | Nombre del rol           |

`vencido` lo calcula la API: la interfaz no compara fechas.

## 7. Tipografía

| Uso                         | Fuente                         | Por qué                                                              |
| --------------------------- | ------------------------------ | -------------------------------------------------------------------- |
| Títulos (`h1` a `h3`, logo) | **Fraunces** (serifa variable) | Clásica y literaria, con un punto juguetón: une las tres sensaciones |
| Texto, formularios, tablas  | **Geist Sans** (ya instalada)  | Moderna y muy legible en pantalla                                    |
| ISBN, ids, `requestId`      | **Geist Mono** (ya instalada)  | Los códigos se leen carácter por carácter                            |

Se cargan con `next/font/google`, que las sirve desde el propio dominio (sin peticiones a Google desde el navegador; compatible con `font-src 'self'` del CSP).

Escala (móvil → escritorio): `h1` 2rem → 2.5rem; `h2` 1.5rem → 1.875rem; `h3` 1.25rem; cuerpo **1rem (mínimo)**, `line-height` 1.6; texto secundario 0.875rem solo en metadatos. Ancho de lectura máximo ~70 caracteres.

## 8. Forma y espacio

- Radio base `0.75rem`: tarjetas `rounded-lg`, inputs y botones `rounded-md`, píldoras `rounded-full`.
- Espaciado: la escala de Tailwind (múltiplos de 4 px). Separación entre secciones ≥ `2rem`; padding de tarjeta `1rem` (móvil) / `1.5rem` (escritorio).
- **Fondos de apoyo dentro de una tarjeta** (barras, esqueletos): `secondary`, no `muted`. En oscuro, `muted` y `card` son el mismo color y el fondo desaparece.
- Sombras mínimas: tarjetas planas con borde `border`; sombra solo en elementos flotantes (menús, diálogos).

## 9. Modo oscuro

- Clase `.dark` en `<html>`. Por defecto se sigue el sistema (`prefers-color-scheme`); el usuario puede elegir claro, oscuro o sistema, y la preferencia se guarda en `localStorage` (no es un dato sensible).
- Para evitar el destello de tema incorrecto, un script mínimo en el `<head>` aplica la clase antes de pintar. Se implementa en F2 siguiendo `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`.
- El fondo oscuro es tinta cálida (`papel-950`), no negro puro; las tarjetas suben un paso (`papel-900`).
- Toda pantalla nueva se revisa en **los dos modos** antes del PR.

## Iniciales en círculo (`--avatar`, `--avatar-foreground`)

Los círculos con iniciales (menú de cuenta, perfil, autores, usuarios, mostrador) usan su propio par de tokens.
En oscuro, `--primary` (bosque-400) sobre `--secondary` (papel-800) daba **4.4:1** y fallaba AA para texto
normal; lo detectó axe en el test E2E de accesibilidad. Ahora el texto es bosque-300: **5.9:1**.
Los círculos que solo llevan un **icono** siguen con `bg-secondary text-primary`: un icono pide 3:1 (WCAG 1.4.11), y 4.4:1 cumple.
