# Accesibilidad: Nexo Literario

Reglas de accesibilidad de `biblioteca-web`. El objetivo es **WCAG 2.2 nivel AA** como mínimo, en modo claro y oscuro. Se apoya en `paleta-colores.md` (contrastes medidos) y `ux-ui.md` (textos y patrones). La accesibilidad no es una fase final: cada PR la cumple.

## 1. Principios

1. **HTML nativo primero.** Un `<button>` ya es enfocable, activable con Enter y Espacio, y se anuncia bien. Un `<div onClick>` no. ARIA es el último recurso, no el primero.
2. **Nada depende de un solo canal.** Ni del color, ni del mouse, ni de la vista, ni del hover.
3. **El foco siempre es visible y siempre tiene sentido.** Quien navega con teclado debe saber dónde está y adónde va.
4. **Lo que cambia en pantalla se anuncia.** Un aviso, un error o una lista que se actualiza deben llegar también a quien usa lector de pantalla.
5. **La API manda y el texto explica.** Los mensajes de error son texto real en la página, no iconos ni colores.

## 2. Estructura de la página

- `<html lang="es">` (en `src/app/layout.tsx`). Los textos en otro idioma, si aparecen, llevan su `lang`.
- **Landmarks** una sola vez cada uno: `<header>`, `<nav aria-label="Principal">`, `<main id="contenido">`, `<footer>`. Si hay dos `<nav>`, cada uno con `aria-label` distinto.
- **Saltar al contenido:** primer elemento enfocable de la página, visible solo al recibir foco, que lleva a `#contenido`.
- **Un `h1` por página**, y los niveles no se saltan (`h1` → `h2` → `h3`). El nivel se elige por estructura, no por tamaño: el tamaño lo da la clase.
- **Título de pestaña único por ruta** con la API de `metadata` de Next ("Catálogo · Nexo Literario", "Mis préstamos · Nexo Literario"). Next anuncia el cambio de ruta a los lectores de pantalla a partir de ese título o del `h1`, así que debe ser descriptivo.
- **Listas reales:** conjuntos de tarjetas en `<ul>/<li>`; así el lector anuncia "lista de 12 elementos".

## 3. Teclado y foco

- **Todo lo interactivo se alcanza con Tab** en orden lógico (el orden del DOM; no se usa `tabindex` positivo).
- **Enter y Espacio** activan botones; **Enter** sigue enlaces. Los enlaces navegan, los botones ejecutan: no se mezclan.
- **Anillo de foco:** el de dos capas definido en `paleta-colores.md`, con `:focus-visible`. Nunca `outline: none` sin reemplazo.
- **Foco no tapado (WCAG 2.4.11):** el encabezado fijo no debe ocultar el elemento enfocado; se usa `scroll-margin-top` en los destinos y en los elementos enfocables.
- **Sin trampas de teclado:** salvo en diálogos, donde el foco queda dentro a propósito y se sale con Escape.
- **Al cambiar de ruta**, el foco vuelve al inicio del contenido (lo hace Next); al abrir un diálogo, va a su primer control o al botón seguro (Cancelar en confirmaciones destructivas); al cerrarlo, **vuelve al elemento que lo abrió**.
- **Tras una acción que quita el elemento enfocado** (eliminar una fila), el foco se mueve al siguiente elemento lógico (la fila siguiente, o el título de la lista si no queda ninguna). No se deja caer al `<body>`.
- **Atajos de teclado propios:** ninguno por ahora. Si algún día se añaden, se podrán desactivar y no usarán una sola tecla.

## 4. ARIA: solo cuando hace falta

| Regla                               | Detalle                                                                                                                                            |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primera regla                       | Si existe un elemento HTML con ese comportamiento, se usa ese.                                                                                     |
| Nombre accesible                    | Todo control tiene uno. Un botón de solo icono lleva `aria-label` ("Cerrar", "Abrir menú"); el icono lleva `aria-hidden="true"`.                   |
| El nombre contiene el texto visible | Si el botón dice "Pedir prestado", su `aria-label` (si lo hay) empieza igual. Así funciona el control por voz (WCAG 2.5.3).                        |
| Contexto en acciones repetidas      | Varios "Devolver" en una lista se distinguen: `aria-label="Devolver «Rayuela»"` o texto oculto solo para lectores (`sr-only`).                     |
| Estados                             | `aria-expanded` en lo que abre y cierra (menú, panel), `aria-current="page"` en el enlace de la página actual, `aria-busy` en regiones que cargan. |
| Prohibido                           | `role="button"` en un `<div>`; `aria-label` en elementos que no son interactivos ni landmarks; ARIA que contradice la semántica nativa.            |

Los componentes con comportamiento complejo (diálogo, menú desplegable, selector, tooltip) se construyen sobre **primitivas accesibles probadas** (Radix UI, la base de shadcn/ui) y no se reescriben a mano. Se revisan sus versiones al instalarlas en F2.

## 5. Formularios

- **`<label>` real** enlazado con `htmlFor`/`id` a cada campo. El marcador de posición (`placeholder`) no sustituye a la etiqueta.
- **Errores:** texto bajo el campo, con icono y color, enlazado con `aria-describedby`, y el campo con `aria-invalid="true"`. El mensaje empieza por lo que hay que corregir, no por "Error".
- **Resumen de errores al enviar:** el foco va al primer campo con error. Si hay varios, un resumen arriba (`role="alert"` o foco programático) los lista como enlaces a cada campo.
- **Ayuda** (requisitos de contraseña) también con `aria-describedby`, y visible antes del error.
- **`autocomplete` correcto** (`email`, `current-password`, `new-password`, `name`): ayuda a gestores de contraseñas y a personas con dificultades motrices o de memoria.
- **Autenticación accesible (WCAG 3.3.8):** se permite pegar en los campos de contraseña y usar gestores. Ninguna prueba cognitiva (acertijos, transcribir caracteres) para iniciar sesión.
- **Datos ya dados (WCAG 3.3.7):** no se vuelve a pedir lo que la persona ya escribió en el mismo flujo (por ejemplo el correo tras el registro, que se rellena en "Iniciar sesión").
- **Botón "Mostrar contraseña":** es un botón con `aria-pressed`, no un `checkbox` disfrazado, y no cambia el foco.
- **Agrupar:** conjuntos de opciones (filtros de estado) dentro de `<fieldset>` con `<legend>`.

## 6. Contenido dinámico y avisos

| Qué cambia                           | Cómo se anuncia                                                                                                      |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Aviso de éxito o información (toast) | Región `role="status"` (cortés, `aria-live="polite"`), presente en el DOM desde el inicio; solo se inserta el texto. |
| Error de una acción                  | `role="alert"` (asertivo) solo para errores que bloquean. Los demás, `status`.                                       |
| Resultados de búsqueda o filtro      | Una región `aria-live="polite"` con el total: "12 libros encontrados". No se anuncia cada tarjeta.                   |
| Carga de una lista                   | `aria-busy="true"` en la región y un texto para lectores ("Cargando libros"). Los esqueletos son `aria-hidden`.      |
| "Cargar más"                         | Se anuncia cuántos elementos nuevos llegaron, y el foco se queda en el botón o pasa al primer elemento nuevo.        |
| Cuenta regresiva de `Retry-After`    | No se anuncia segundo a segundo: se anuncia al inicio ("Vuelve a intentarlo en 30 segundos") y cuando termina.       |

Los avisos temporales **no desaparecen antes de poder leerse**: los de error se quedan hasta cerrarse; los de éxito duran lo suficiente (≥ 5 s) y se pausan al recibir foco o hover.

## 7. Diálogos y paneles

- `role="dialog"` o `alertdialog` (confirmaciones destructivas) con `aria-modal="true"`, `aria-labelledby` (el título) y `aria-describedby` (el cuerpo).
- El foco queda atrapado dentro mientras está abierto; lo de afuera se marca como inerte. Escape cierra, salvo que la acción esté en curso.
- El panel lateral del menú móvil sigue las mismas reglas.
- El fondo no se desplaza (`overflow: hidden` en el cuerpo) mientras hay un diálogo abierto.

## 8. Tablas y listas de datos

- Datos tabulares (usuarios, gestión, auditoría) en `<table>` con `<caption>` (puede ser `sr-only`), `<th scope="col">` y, si hay encabezados de fila, `scope="row"`.
- Columnas ordenables: el encabezado es un botón con `aria-sort="ascending|descending|none"` en el `<th>`.
- En móvil, la tabla puede convertirse en lista de tarjetas, pero la información y el orden de lectura son los mismos.
- Una tabla ancha nunca obliga a desplazarse en horizontal toda la página: el contenedor puede desplazarse y es enfocable (`tabindex="0"` con nombre) para quien usa teclado.
- **Estados** (Activo, Vencido, Devuelto, Agotado): siempre **texto + icono**, nunca solo color. Los iconos decorativos van `aria-hidden`; el texto ya dice el estado.

## 9. Color, contraste y tamaño

- **Contraste de texto ≥ 4.5:1** (≥ 3:1 para texto grande: 24 px, o 19 px en negrita) y **de componentes y bordes ≥ 3:1** (WCAG 1.4.11), en ambos modos. Los valores medidos están en `paleta-colores.md`; el script `tokens.py` termina con `fallos: 0` o el cambio no se acepta.
- **Solo tokens semánticos** en los componentes. Un color primitivo suelto se salta la verificación de contraste.
- **Objetivos táctiles de 44 × 44 px** (el mínimo AA de WCAG 2.2 es 24 × 24; aquí se exige más, porque es lo cómodo en móvil).
- **Texto en `rem`**, nunca en `px` fijos. La página debe seguir usable con la letra al 200 % y el zoom al 400 % (equivale a 320 px de ancho): **sin desplazamiento horizontal** (reflow, WCAG 1.4.10).
- **Espaciado de texto** modificable por la persona (interlineado 1,5, etc.) sin perder contenido: no se fijan alturas rígidas en cajas de texto.
- **Texto sobre imagen o color:** la portada generada lleva la inicial en un contraste suficiente sobre su fondo; es decorativa (`alt=""`), así que no es un requisito de contenido.
- **`forced-colors` (modo de alto contraste de Windows):** los bordes y el anillo de foco usan colores del sistema (`CanvasText`, `Highlight`) para no desaparecer.
- **Modo oscuro:** respeta la preferencia del sistema (`prefers-color-scheme`) y el selector tiene tres estados con texto: Claro, Oscuro, Sistema.

## 10. Movimiento y tiempo

- `prefers-reduced-motion: reduce` desactiva desplazamientos, escalados y pulsos; quedan solo cambios de opacidad.
- Nada parpadea más de 3 veces por segundo.
- Sin límites de tiempo en formularios. La sesión que caduca se renueva sola; si no se puede, se avisa y se conserva lo escrito cuando sea posible.
- Contenido que aparece con hover o foco (tooltips) se puede descartar (Escape), se puede recorrer con el puntero sin que desaparezca, y **nunca es la única vía** a una función.

## 11. Imágenes y medios

- La portada generada es decorativa: `alt=""` (o `aria-hidden`), porque el título y el autor ya están como texto al lado.
- Si algún día hay portadas reales: `alt` vacío si el título está al lado; si la imagen es el único contenido, `alt` descriptivo.
- Iconos solos: `aria-label` en el botón que los contiene, no en el SVG.
- Sin vídeo ni audio por ahora; si llegan, subtítulos y control de reproducción.

## 12. Herramientas y pruebas

| Capa                     | Herramienta                                                                                                | Cuándo                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Análisis estático        | `eslint-plugin-jsx-a11y` (viene en la configuración de `eslint-config-next`)                               | En cada commit y en CI         |
| Pruebas de componentes   | `jest-axe` o `vitest-axe`                                                                                  | Con cada componente nuevo (F2) |
| Pruebas de pantalla      | `@axe-core/playwright` en los flujos principales                                                           | En CI desde F3                 |
| Auditoría                | Lighthouse (accesibilidad ≥ 95)                                                                            | Antes de cerrar cada fase      |
| **Manual (obligatoria)** | Solo teclado; zoom 200 % y 400 %; modo oscuro; un lector de pantalla (NVDA en Windows) en los flujos clave | Antes de cerrar cada fase      |

Las herramientas automáticas encuentran solo una parte de los problemas (en general se estima menos de la mitad). La revisión manual con teclado y lector de pantalla no se omite.

**Flujos clave para la prueba manual:** iniciar sesión; buscar y filtrar el catálogo; pedir prestado un libro; ver "Mis préstamos"; devolver un libro en el mostrador; eliminar con diálogo de confirmación.

## 13. Checklist de accesibilidad por PR

- [ ] ¿Se puede hacer todo solo con teclado, en orden lógico y con el foco siempre visible y no tapado?
- [ ] ¿Se usa HTML semántico (botón es `<button>`, enlace es `<a>`) y hay un solo `h1` con niveles ordenados?
- [ ] ¿Cada control tiene nombre accesible, y los botones de solo icono llevan `aria-label`?
- [ ] ¿Los campos tienen `<label>`, y los errores van con `aria-describedby` y `aria-invalid`?
- [ ] ¿Los cambios dinámicos (avisos, resultados, cargas) se anuncian con la región adecuada?
- [ ] ¿Los diálogos atrapan y devuelven el foco, y se cierran con Escape?
- [ ] ¿Los estados llevan texto además de color, y los contrastes cumplen en claro y oscuro?
- [ ] ¿Funciona a 360 px y con zoom al 200 %, sin desplazamiento horizontal?
- [ ] ¿Se respeta `prefers-reduced-motion`?
- [ ] ¿Pasó `jsx-a11y`, las pruebas con axe y la revisión manual del flujo tocado?
