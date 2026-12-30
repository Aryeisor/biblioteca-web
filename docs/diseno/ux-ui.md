# UX/UI: Nexo Literario

Principios, patrones y textos de la interfaz de `biblioteca-web`. Se apoya en `paleta-colores.md` (colores, tipografía, botones), `arquitectura-frontend.md` (dónde vive cada cosa) y el contrato de la API (`docs/openapi.yaml`). Las reglas de accesibilidad están en `accesibilidad.md`.

## 1. Principios

1. **La interfaz dice la verdad.** Nunca se muestra un éxito que el servidor no confirmó. Prestar y devolver no usan actualización optimista: el servidor decide (stock, límite, duplicados) y la pantalla se refresca con su respuesta. Única excepción: el corazón de favoritos, que es personal y reversible; cambia al instante y, si la API falla, vuelve atrás y lo explica.
2. **Una acción principal por vista.** Un solo botón primario; lo demás es secundario. Quien llega a una pantalla sabe qué se espera de él.
3. **Los errores explican y ofrecen salida.** Cada mensaje dice qué pasó y qué hacer, sin códigos ni jerga. Lo técnico (`requestId`) se muestra aparte, solo cuando sirve para pedir ayuda.
4. **Cuatro estados siempre.** Toda lista o vista se diseña con cargando, vacío, error y datos. Un estado olvidado es un bug de UX.
5. **Móvil primero.** Se diseña para 360 px de ancho y se amplía. Ninguna función exige pasar el mouse por encima (hover).
6. **Aire y jerarquía.** Pocas cosas por pantalla, mucho espacio, un título claro. La lectura es el producto de una biblioteca.
7. **Lo que el rol no puede hacer no se muestra; lo que no puede hacer ahora se explica.** Un lector no ve "Eliminar libro". Un libro agotado dice "Agotado", no desaparece.
8. **Todo se comparte con un enlace.** Búsqueda, filtros, orden y página viven en la URL.

## 2. Voz y tono

Cálida y directa, como una bibliotecaria que te atiende bien: sin solemnidad, sin diminutivos, sin jerga. Se tutea (`tú`), igual que los mensajes de la API.

| Regla                                                          | Sí                         | No                                        |
| -------------------------------------------------------------- | -------------------------- | ----------------------------------------- |
| Mayúscula solo al inicio (como en una oración)                 | Pedir prestado             | Pedir Prestado                            |
| Títulos, etiquetas y botones sin punto final                   | Mis préstamos              | Mis préstamos.                            |
| Textos de ayuda y descripciones sí llevan punto                | Usa al menos 8 caracteres. | Usa al menos 8 caracteres                 |
| Verbo primero en botones, de 1 a 3 palabras                    | Devolver libro             | Devolución                                |
| Voz activa y cercana                                           | Pediste «Rayuela»          | El libro «Rayuela» fue solicitado         |
| Sin "por favor", sin "exitosamente", sin signos de exclamación | Contraseña actualizada     | ¡Tu contraseña se actualizó exitosamente! |
| Sin "simplemente", "solo tienes que", "fácil"                  | Escribe tu correo          | Simplemente escribe tu correo             |
| Puntos suspensivos solo para procesos en curso                 | Guardando…                 | Más opciones…                             |
| Nunca "Aceptar" ni "OK"                                        | Entendido (solo en avisos) | Aceptar                                   |
| Nunca "Haz clic aquí"                                          | Ver mis préstamos          | Haz clic aquí                             |
| "Y", nunca "&"                                                 | Libros y autores           | Libros & autores                          |

**Vocabulario fijo** (siempre el mismo término para lo mismo):

| Concepto            | Se dice                                       | Nunca                                     |
| ------------------- | --------------------------------------------- | ----------------------------------------- |
| `libro.stock`       | ejemplares disponibles                        | stock, existencias, copias                |
| `prestamo`          | préstamo                                      | reserva, alquiler                         |
| `devolver`          | devolver                                      | entregar, retornar                        |
| `fecha_vencimiento` | vence el…                                     | fecha límite, deadline                    |
| `rol`               | Lector, Bibliotecario, Administrador          | lector, admin (en minúsculas o en inglés) |
| `usuario`           | usuario o persona (en el mostrador: "lector") | cliente                                   |

Plurales con `Intl.PluralRules('es')`: "1 ejemplar disponible", "4 ejemplares disponibles". Nunca "ejemplar(es)".

**Fechas** (zona del navegador, `es-CO`): lo que es una fecha se muestra solo como fecha ("Vence el 29 de enero"); la hora se reserva para eventos reales (la auditoría: "29 ene 2026, 3:42 p. m."). La API entrega UTC: se convierte al mostrar.

## 3. Estructura general

```
┌──────────────────────────────────────────────────────────┐
│ Nexo Literario    Catálogo  Autores  [según rol]   ☾  ◯ │  ← encabezado
├──────────────────────────────────────────────────────────┤
│ Título de la página (h1, serifa)                          │
│ Descripción breve (opcional)                              │
│ [barra de búsqueda y filtros]                             │
│ contenido                                                 │
├──────────────────────────────────────────────────────────┤
│ Nexo Literario · pie mínimo                               │
└──────────────────────────────────────────────────────────┘
```

- **Encabezado:** logo (símbolo y nombre en Fraunces; por debajo de 360 px, solo el nombre), navegación, selector de tema (claro, oscuro, sistema) y menú de cuenta. En móvil, la navegación se abre en un panel lateral desde un botón con el texto "Menú".
- **Contenido:** ancho máximo `max-w-6xl`; el texto corrido, ~70 caracteres. Un solo `h1` por página.
- **Enlace "Saltar al contenido"** como primer elemento enfocable (detalles en `accesibilidad.md`).

### Navegación por rol

| Quién         | Encabezado                                                                         | Menú de cuenta (y panel móvil)                                                                   |
| ------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Sin sesión    | Catálogo · Autores · tema (iconos) · Iniciar sesión · **Crear cuenta** (Destacado) | —                                                                                                |
| Lector        | Catálogo · Autores · Mis préstamos · Favoritos                                     | Mi perfil · Cerrar sesión                                                                        |
| Bibliotecario | Igual que el lector                                                                | Mi perfil · **Panel de gestión** (Mostrador, Vencidos, Libros, Autores, Géneros) · Cerrar sesión |
| Administrador | Igual que el lector                                                                | Mi perfil · **Panel de gestión** (todo lo anterior + Usuarios, Auditoría) · Cerrar sesión        |

El **Panel de gestión** (`/panel`) es una sola área con barra lateral: cada sección declara la acción que exige (`shared/auth/permisos.ts`) y cada rol ve solo las suyas (`shared/ui/secciones-panel.ts`). Así el encabezado no crece con cada rol.

Mientras la sesión se está resolviendo (`cargando`), el encabezado muestra esqueletos en lugar de saltar de "Sin sesión" a "Lector".

### Puntos de quiebre (Tailwind v4)

| Ancho            | Catálogo                                          | Tablas                             |
| ---------------- | ------------------------------------------------- | ---------------------------------- |
| < 640 px (móvil) | 1 columna; tarjeta horizontal con portada pequeña | Se convierten en lista de tarjetas |
| ≥ 640 px         | 2 columnas                                        | Tabla                              |
| ≥ 1024 px        | 3 columnas                                        | Tabla                              |
| ≥ 1280 px        | 4 columnas                                        | Tabla                              |

Áreas táctiles de al menos **44 × 44 px**.

## 4. Los cuatro estados

| Estado       | Regla                                                                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cargando** | Esqueleto con la forma del contenido (no un spinner a pantalla completa). Se muestra solo si la carga pasa de ~200 ms, para evitar el parpadeo. Al "cargar más", 3 filas de esqueleto al final. |
| **Vacío**    | Una invitación, no una disculpa: título que nombra el espacio, una línea de explicación y, si hay acción posible, un botón. Se distingue "no hay datos" de "tu búsqueda no encontró nada".      |
| **Error**    | Qué pasó y qué hacer, con botón "Reintentar". Si es un 500, se añade el código de referencia (`requestId`). **Nunca se muestra un error como si fuera un vacío.**                               |
| **Datos**    | El contenido. Con filtros activos, una línea con el total ("12 libros") y un botón "Limpiar filtros".                                                                                           |

**Excepción, las filas del inicio:** «Más leídos», «Recién agregados» y los géneros son sugerencias. Si fallan o vienen vacías no se muestran, y el catálogo sigue debajo. «Tus favoritos» sí avisa y ofrece "Reintentar": ocultarla parecería que no tienes favoritos. La franja de préstamos (sección 5) también avisa si falla, pero no muestra esqueleto: anunciaría algo que quizá no existe.

### Textos de los estados vacíos

| Pantalla                                   | Título                                                              | Cuerpo                                           | Acción                                             |
| ------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------- |
| Catálogo (búsqueda sin resultados)         | No encontramos libros con esa búsqueda                              | Prueba con otras palabras o quita algún filtro.  | Limpiar filtros                                    |
| Catálogo (sin libros)                      | Aún no hay libros en el catálogo                                    | Vuelve pronto.                                   | (Bibliotecario y administrador: **Agregar libro**) |
| Mis préstamos                              | No tienes préstamos activos                                         | Explora el catálogo y pide tu próximo libro.     | Ver catálogo                                       |
| Mis préstamos (vencidos)                   | No tienes préstamos vencidos                                        | Todo al día.                                     | (ninguna)                                          |
| Favoritos                                  | Aún no tienes favoritos                                             | Toca el corazón de un libro para guardarlo aquí. | Ver catálogo                                       |
| Mostrador (sin usuario elegido)            | Busca a un lector para empezar                                      | Escribe su nombre o correo.                      | (campo de búsqueda)                                |
| Mostrador (lector sin préstamos)           | {Nombre} no tiene préstamos activos                                 | Busca un libro para prestarle uno.               | (campo de búsqueda)                                |
| Préstamos vencidos (personal)              | Nadie tiene préstamos vencidos                                      | Todo al día.                                     | (ninguna)                                          |
| Autores                                    | No encontramos autores con esa búsqueda                             | Revisa el nombre o prueba con una parte.         | Limpiar búsqueda                                   |
| Usuarios                                   | No hay usuarios con esa búsqueda                                    | Prueba con otro nombre o correo.                 | Limpiar filtros                                    |
| Auditoría                                  | Aún no hay actividad registrada                                     | Los eventos aparecerán aquí.                     | (ninguna)                                          |
| Detalle de libro (mi reseña, sin préstamo) | Podrás escribir una reseña cuando hayas tenido este libro prestado. | (Aviso informativo, sin título aparte)           | (ninguna)                                          |
| Detalle de libro (reseñas)                 | Todavía nadie ha escrito sobre este libro.                          | (Aviso informativo en la sección)                | (ninguna)                                          |

### Textos de error de carga

| Situación                                    | Título                                             | Cuerpo                                                                    | Acción                     |
| -------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------- |
| Falla la red (el `fetch` lanza)              | No pudimos conectar                                | Revisa tu conexión e inténtalo de nuevo.                                  | Reintentar                 |
| Falla una lista                              | No pudimos cargar {los libros / tus préstamos / …} | Inténtalo de nuevo en un momento.                                         | Reintentar                 |
| `500 ERROR_INTERNO`                          | Algo salió mal de nuestro lado                     | Inténtalo de nuevo. Si sigue pasando, comparte este código: `{requestId}` | Reintentar · Copiar código |
| Un libro que no existe                       | No encontramos este libro                          | Puede que ya no esté en el catálogo.                                      | Volver al catálogo         |
| Una dirección que no existe                  | No encontramos esta página                         | Puede que el enlace esté incompleto o que la página ya no exista.         | Ir al catálogo             |
| `403 PERMISO_DENEGADO` al abrir una pantalla | No tienes acceso a esta página                     | Tu rol no incluye esta función.                                           | Ir al inicio               |

## 5. Catálogo y tarjeta de libro

La tarjeta (`bg-card`, borde `border`, radio `rounded-lg`, sin sombra):

```
┌────────────┐
│  portada   │   Cien años de soledad          ← título, Fraunces, 2 líneas máx.
│  (2:3)     │   Gabriel García Márquez        ← autor, enlace a /autores
│            │   ISBN 9780307474728            ← Geist Mono, texto pequeño
└────────────┘   ✓ 4 ejemplares disponibles     ← píldora suave de estado
                 [ Pedir prestado ]            ← una sola acción
```

- **Portada:** vive en un único componente (`PortadaLibro`), con proporción 2:3 en todas las pantallas. Es decorativa: el título está al lado.
  - **Generada:** un color tomado de cuatro tonos fijos de la paleta (`bosque`, `terracota`, `papel` y `azul`, en sus pasos suaves) elegido por `id % 4`, con la inicial del título en Fraunces. La llevan todos los libros.
  - **Imagen:** si el libro tiene, tapa a la generada al cargar. Tarjetas, listas y préstamos usan `mini` (300 px); el detalle, `grande` (hasta 600 px). Si no carga, se quita y queda la inicial: nunca un icono de imagen rota ni un hueco.
  - Lleva un contorno tenue: una portada blanca se confundiría con la tarjeta.
- **La acción según quién mira y el estado del libro:**

| Situación                            | Se muestra                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------- |
| Sin sesión, hay ejemplares           | Botón secundario **Iniciar sesión para pedir** (lleva a `/login?volverA=…`) |
| Con sesión, hay ejemplares, hay cupo | Botón primario **Pedir prestado**                                           |
| Con sesión, ya tiene ese libro       | Píldora `info` **Ya lo tienes** (no es un botón)                            |
| Con sesión, está en su límite        | Texto: "Llegaste al máximo de {n} préstamos. Devuelve uno para pedir otro." |
| Sin ejemplares (`stock === 0`)       | Píldora `neutral` **Agotado** (no es un botón deshabilitado)                |

Aunque la interfaz sepa estas cosas, la API sigue siendo la autoridad: cada `409` se maneja igual (sección 8).

- **Corazón de favoritos:** solo el icono, debajo de la portada, igual en la tarjeta y en el detalle (escritorio y móvil). Así no le quita ancho al título ni compite con «Pedir prestado», la acción principal. Su hueco se reserva siempre y nada se mueve al aparecer. El área táctil es de 44 × 44 px, el nombre accesible incluye el título del libro y `title` muestra la acción al pasar el mouse. Relleno es favorito, contorno no lo es, y `aria-pressed` lo dice al lector de pantalla (el nombre no cambia). Sin sesión es un enlace a `/login?volverA=/libros/{id}`. Si no se pudo leer la lista no se muestra: un corazón vacío diría «no es favorito».
- **Compartir:** icono a la derecha del corazón, igual en la tarjeta y en el detalle, con o sin sesión. Los dos quedan juntos y centrados bajo la portada, cada uno con su hueco fijo de 44 × 44 px. En pantallas táctiles abre el menú de compartir del sistema (cerrarlo no es un error); en las demás copia el enlace del libro.
- **Vista previa al compartir:** el enlace de un libro muestra en un chat su portada, su título y «De {autor}.» seguido del comienzo de la descripción, en 160 caracteres como máximo. Un libro sin portada y las demás páginas muestran la imagen general, con el logo y el nombre.
- **Detalle de un libro:** el título, el autor, el ISBN y los géneros son el encabezado, sin tarjeta. Cada sección va en la suya (`SeccionTarjeta`): Préstamo, Descripción, Valoración, Tu reseña y Reseñas. Dentro no hay otras tarjetas: las reseñas se separan con líneas.
  - «Préstamo» junta la disponibilidad y la acción de la tabla de arriba.
  - Sin reseñas no hay tarjeta «Valoración»: «Reseñas» ya dice que nadie ha escrito.
  - Una columna en móvil, dos desde 640 px (portada | resto) y tres desde 1024 px (portada | información | préstamo). El orden del HTML no cambia: portada, encabezado, préstamo y las demás secciones.
  - Con tres columnas, «Préstamo» sigue a la vista al bajar, salvo si la ventana mide menos de 32rem de alto: su parte inferior no se alcanzaría.
- **Franja de préstamos:** en el inicio sin filtros, debajo del buscador y solo si la persona tiene préstamos activos. Una frase y el enlace «Ver mis préstamos».
  - Al día (`info`): «Tienes 2 préstamos. El próximo vence el 3 de enero: «Rayuela».»
  - Vencidos (`advertencia`, no `error`: nada falló y hay una salida): «Tienes 1 préstamo vencido: «Ficciones». Devuélvelo en la biblioteca.» Si hay vencidos solo se habla de ellos, y el enlace abre esa lista.
  - No reserva espacio: a quien no tiene préstamos le quedaría un hueco. A cambio, quien sí tiene ve bajar las filas una vez al abrir la página.
- **Filas del inicio:** entre el buscador y «Todos los libros» van «Más leídos», «Recién agregados», hasta tres géneros y, con sesión, «Tus favoritos». Solo se ven sin filtros, en la página 1 y con el orden normal: quien busca quiere resultados. El buscador va antes para que no salte al escribir.
  - Cada fila muestra 3 libros con la misma rejilla del catálogo (3 columnas en escritorio, 2 en tableta, 1 en móvil), sin desplazamiento lateral. «Ver todos» lleva al resto; en «Recién agregados» dice «Ver más» y abre `/recientes`, con los 9 últimos y sin paginación: son novedades, no otro catálogo.
  - Un libro no se repite entre «Más leídos» y los géneros: queda en la primera fila que lo tiene. «Recién agregados» y «Tus favoritos» sí pueden repetirlos: una muestra siempre los tres últimos y la otra, lo que la persona guardó.
  - Un género necesita al menos 2 libros que no estén ya en otra fila; si no, no se muestra.
  - Las tarjetas no muestran ISBN ni disponibilidad: «Más leídos» puede ir unos minutos atrasado y contradecir al catálogo de abajo. El detalle muestra el dato fresco.
  - «Ir a todos los libros» salta las filas: con teclado son muchas paradas de Tab, y en móvil mucho desplazamiento.
- **Filtros y orden:** barra con campo de búsqueda (`q`), selector "Disponibilidad" (Todos, Solo disponibles), selector "Género" (`GET /generos`, solo los que tienen libros; se oculta si la API no responde; las tarjetas muestran sus géneros como texto) y "Ordenar por" (Título, Autor, Ejemplares) con dirección. Todo en la URL; al cambiar un filtro se vuelve a la página 1. Por autor se filtra desde la página «Autores» (`/?autorId=`); falta un selector de autor con búsqueda en esta barra.
- **Búsqueda:** espera ~300 ms sin escribir antes de pedir, y cancela la petición anterior. La búsqueda ignora tildes: la interfaz no normaliza el texto.
- **Paginación por página** (catálogo, favoritos, autores, usuarios): "Anterior · Página 2 de 7 · Siguiente" y el total ("132 libros"). Una página inexistente muestra el vacío, no un error.
- **Paginación por cursor** (préstamos, auditoría): botón **Cargar más** al final; sin total ni página anterior. Al cambiar un filtro se descarta el cursor.

## 6. Formularios

- **Etiqueta siempre visible** encima del campo (nunca solo un marcador de posición, que desaparece al escribir). El marcador es un ejemplo real: `ana@correo.com`, no "Escribe tu correo".
- **Campos obligatorios:** se marcan los opcionales ("opcional"), porque casi todo es obligatorio.
- **Errores junto al campo**, debajo, con icono y texto (el color solo no basta), enlazados con `aria-describedby`. Los errores llegan del servidor en `errores[]` y se pintan por `campo`; los campos sin input (`body`, `id`) se muestran como un aviso general arriba del formulario.
- **Cuándo validar:** al salir del campo por primera vez (`onBlur`) y luego al escribir; al enviar, el foco va al primer campo con error. No se muestran errores mientras alguien aún está escribiendo por primera vez.
- **Botón de envío:** primario, con el verbo del formulario ("Crear cuenta", "Guardar cambios"), en estado "cargando" mientras responde ("Guardando…").
- **Contraseña:** botón "Mostrar" para verla, y los requisitos visibles **antes** de equivocarse ("Mínimo 8 caracteres"). El límite real es de 72 **bytes**: si el servidor la rechaza, se muestra su mensaje. `autocomplete="current-password"` y `"new-password"` para los gestores de contraseñas.
- **Editar un libro:** el formulario no muestra ni envía los ejemplares. Un préstamo los cambia mientras está abierto, y guardar pisaría ese cambio. Tienen su propio control ("Actualizar ejemplares", `PATCH`).
- **Portada:** también tiene su propio control, el botón «Portada» de cada libro, porque en la API es otra ruta. Al agregar un libro, el diálogo pasa a un segundo paso para ponérsela, que se puede saltar. La vista previa recorta igual que la API (2:3, por el centro). El formato, el peso y las medidas se revisan antes de subir y el motivo sale junto al campo.
- **Autor de un libro:** se busca por nombre en la caja «Buscar autor», que no muestra nada hasta escribir. Cada resultado es un botón con el nombre y sus libros («3 libros»), que distingue a dos autores con el mismo nombre.
  - Con un autor elegido se ve su nombre y «Cambiar autor». Mientras se busca otro, «Autor actual: Julio Cortázar» sigue a la vista con «Cancelar»: si se guarda sin elegir, queda ese. El texto escrito nunca se guarda como autor.
  - Se muestran 20 como máximo: «Mostramos 20 de 34 autores. Escribe más para acotar.»
  - El foco pasa a la caja al pulsar «Cambiar autor» y vuelve a ese botón al elegir o cancelar.
- **Salir con cambios sin guardar:** aviso de confirmación solo en formularios largos (gestión de libros).

### Pantallas de acceso

| Pantalla           | Detalles                                                                                                                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Iniciar sesión     | Correo y contraseña. Error de credenciales como aviso general, sin decir cuál de los dos falló: **"El correo o la contraseña no coinciden."** Enlace a "Crear cuenta". Tras iniciar, vuelve a `volverA` si es una ruta interna válida. |
| Crear cuenta       | Nombre, correo, contraseña. El registro no inicia sesión (decidido): al terminar lleva a "Iniciar sesión" con el aviso "Cuenta creada. Ya puedes iniciar sesión." y el correo ya escrito.                                              |
| Cambiar contraseña | Contraseña actual, nueva y confirmación (esta última solo se valida en el cliente). Éxito: "Contraseña actualizada. Cerramos tus otras sesiones."                                                                                      |

## 7. Acciones destructivas y confirmaciones

Toda eliminación abre un diálogo **antes** de actuar (nunca "eliminar al hacer clic"):

- Título con el nombre del recurso: **Eliminar «Cien años de soledad»**.
- Cuerpo: qué se pierde y que no se puede deshacer.
- Botones: **Cancelar** (secundario, con el foco inicial) y **Eliminar libro** (destructivo, con el verbo concreto, no "Aceptar").
- Escape y clic fuera cierran sin actuar.

| Acción                           | Cuerpo del diálogo                                                                                | Si la API responde `409 REGISTRO_RELACIONADO`                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Eliminar libro                   | Esta acción no se puede deshacer.                                                                 | No se puede eliminar «{título}» porque tiene préstamos registrados, incluso ya devueltos.                                                    |
| Eliminar autor                   | Esta acción no se puede deshacer.                                                                 | No se puede eliminar a {nombre} porque tiene libros en el catálogo.                                                                          |
| Eliminar género                  | Esta acción no se puede deshacer.                                                                 | No se puede eliminar «{nombre}» porque ya tiene libros. (Se avisa en la página: al releer la lista desaparece el botón, y con él el diálogo) |
| Quitar la portada                | La imagen se borra. Para recuperarla tendrás que subirla otra vez.                                | (no aplica)                                                                                                                                  |
| Eliminar usuario (administrador) | Se eliminarán la cuenta y sus sesiones. Esta acción no se puede deshacer.                         | No se puede eliminar a {nombre} porque tiene préstamos registrados.                                                                          |
| Eliminar mi cuenta               | Se cerrará tu sesión y no podrás recuperar la cuenta.                                             | No puedes eliminar tu cuenta porque tienes préstamos registrados.                                                                            |
| Cambiar rol                      | {Nombre} pasará de {rol} a {rol nuevo}.                                                           | (aviso) Los permisos nuevos se aplican por completo en unos minutos como máximo.                                                             |
| Borrar reseña ajena (admin)      | Se quitan su puntuación y su comentario. No se puede deshacer y queda registrado en la auditoría. | (no aplica; un `404` cuenta como éxito: ya estaba borrada)                                                                                   |

Cerrar sesión **no** pide confirmación. "Cerrar sesión en todos los dispositivos" sí, con una línea que aclara que los accesos ya abiertos pueden seguir funcionando unos minutos.

## 8. Catálogo de mensajes de error

**La decisión se toma por `code` y, si no existe, por el estado HTTP y la operación. Nunca por el texto de `message`.** Los dos `409` sin `code` (sin stock y "ya devuelto") se distinguen por la operación: uno viene de `POST /prestamos` y el otro de `PATCH …/devolver`.

| Origen                                                     | Lo que ve la persona                                                                                                      | Cómo se muestra                             | Qué hace la interfaz                                                                                                    |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `VALIDACION_FALLIDA`                                       | El mensaje de cada campo (viene de la API en español)                                                                     | Junto a cada input                          | Foco en el primer campo con error                                                                                       |
| `401 TOKEN_EXPIRADO`                                       | (nada)                                                                                                                    | —                                           | Renueva la sesión y reintenta una vez                                                                                   |
| `409 REFRESH_EN_CURSO`                                     | (nada)                                                                                                                    | —                                           | Espera ~0,5 s y reintenta                                                                                               |
| `401 SESION_INVALIDA` / `TOKEN_INVALIDO`                   | Tu sesión terminó. Inicia sesión de nuevo.                                                                                | Aviso en la página de acceso                | Limpia sesión y caché; lleva a `/login?volverA=…`                                                                       |
| `401` sin `code` (login)                                   | El correo o la contraseña no coinciden.                                                                                   | Aviso general del formulario                | —                                                                                                                       |
| `400 PASSWORD_ACTUAL_INCORRECTA`                           | La contraseña actual no es correcta.                                                                                      | Junto al campo `passwordActual`             | **No** cierra la sesión                                                                                                 |
| `403 RESENA_REQUIERE_PRESTAMO`                             | Solo puedes reseñar un libro que hayas tenido prestado.                                                                   | Aviso dentro del formulario de reseña       | Nada más (la interfaz ya oculta el formulario si no hubo préstamo)                                                      |
| `403 PERMISO_DENEGADO` (acción)                            | No tienes permiso para hacer esto.                                                                                        | Aviso (toast)                               | Nada más; no es un error de sesión                                                                                      |
| `404` sin `code`                                           | No encontramos lo que buscas.                                                                                             | Página o aviso según el contexto            | Ofrece volver                                                                                                           |
| `409 REGISTRO_DUPLICADO`                                   | Ese correo ya está registrado. / Ya existe un libro con ese ISBN. / Ya existe un género con ese nombre.                   | Junto al campo (`email`, `isbn` o `nombre`) | —                                                                                                                       |
| `409 REGISTRO_RELACIONADO`                                 | Ver sección 7 (depende del recurso)                                                                                       | Aviso dentro del diálogo                    | Deja el diálogo abierto con el motivo                                                                                   |
| `409 PRESTAMO_DUPLICADO`                                   | Ya tienes este libro prestado. _(si lo presta el personal:)_ {Nombre} ya tiene este libro prestado.                       | Aviso informativo, no de error              | Refresca préstamos y libro. El texto de la API dice "Ya tienes" aunque lo cree el personal: la interfaz escribe el suyo |
| `409 LIMITE_PRESTAMOS`                                     | Llegaste al máximo de {n} préstamos. Devuelve uno para pedir otro. _(personal:)_ {Nombre} ya tiene {n} préstamos activos. | Aviso                                       | Refresca la lista de préstamos                                                                                          |
| `409 LIMITE_FAVORITOS`                                     | Llegaste al máximo de favoritos. Quita alguno para guardar otro.                                                          | Aviso de advertencia bajo el corazón        | El corazón vuelve a su estado anterior                                                                                  |
| `409` sin `code` en `POST /prestamos`                      | Ya no quedan ejemplares disponibles.                                                                                      | Aviso                                       | Refresca el libro (pasa a "Agotado")                                                                                    |
| `409` sin `code` en `PATCH …/devolver`                     | Este préstamo ya estaba devuelto.                                                                                         | Aviso informativo                           | Refresca el préstamo                                                                                                    |
| `429 DEMASIADAS_PETICIONES`, `DEMASIADOS_REFRESCOS`        | Demasiados intentos. Vuelve a intentarlo en {N} s.                                                                        | Aviso con cuenta regresiva (`Retry-After`)  | Botón en espera hasta que termine                                                                                       |
| `429 DEMASIADOS_INTENTOS` (login)                          | Demasiados intentos con este correo. Espera {N} min e inténtalo de nuevo.                                                 | Aviso general del formulario                | Igual                                                                                                                   |
| `429 DEMASIADOS_REGISTROS`                                 | Se crearon muchas cuentas desde tu conexión. Vuelve a intentarlo más tarde.                                               | Aviso general                               | —                                                                                                                       |
| `429 DEMASIADOS_CAMBIOS_PASSWORD`                          | Demasiados intentos. Vuelve a intentarlo en {N} min.                                                                      | Aviso general                               | —                                                                                                                       |
| `400 CURSOR_INVALIDO`                                      | (nada)                                                                                                                    | —                                           | Vuelve a la primera página en silencio                                                                                  |
| `JSON_INVALIDO`, `PETICION_INVALIDA`, `RUTA_NO_ENCONTRADA` | No pudimos completar la acción. Inténtalo de nuevo.                                                                       | Aviso                                       | Es un error del frontend: se registra                                                                                   |
| `500 ERROR_INTERNO`                                        | Algo salió mal de nuestro lado. Inténtalo de nuevo.                                                                       | Aviso con código de referencia              | —                                                                                                                       |
| Sin conexión (el `fetch` lanza)                            | No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.                                                             | Aviso                                       | Reintentar                                                                                                              |

Un único módulo (`shared/api/errores.ts`) traduce `ErrorApi` a estos textos, para que no haya mensajes copiados en cada pantalla.

**Tipos de aviso** (`shared/ui/aviso.tsx`): toda alerta del sistema lleva fondo suave, texto fuerte e icono; nunca texto suelto.

| Tipo          | Cuándo                                                                   | Icono           |
| ------------- | ------------------------------------------------------------------------ | --------------- |
| `error`       | Algo falló y hay que actuar (red, 500, sin stock)                        | círculo con !   |
| `advertencia` | No está permitido ahora, con una salida (límite de préstamos)            | triángulo con ! |
| `info`        | Dato útil, nada falló (ya lo tienes, ya estaba devuelto, no hay cambios) | círculo con i   |
| `exito`       | El servidor confirmó la acción                                           | círculo con ✓   |

## 9. Feedback tras una acción

| Acción                          | Respuesta de la interfaz                                                                                                                                                                                                                                                     |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pedir prestado                  | Aviso de éxito: **Pediste «{título}». Devuélvelo antes del {fecha}.** y refresco del libro, del catálogo y de "Mis préstamos". El botón pasa a "Ya lo tienes".                                                                                                               |
| Devolver (mostrador y vencidos) | **«{título}» devuelto.** La fila se va cuando el servidor lo confirma, suben los ejemplares del libro y el foco pasa a la fila siguiente, a la anterior o al título: se pueden recibir varios seguidos con el teclado.                                                       |
| Crear o editar libro, autor     | **Libro guardado.** y vuelve al listado. Los errores quedan en el formulario.                                                                                                                                                                                                |
| Poner o quitar una portada      | **Portada de «{título}» guardada.** / **«{título}» quedó sin portada.** Si falla, el diálogo sigue abierto con la imagen elegida, para reintentar.                                                                                                                           |
| Cambiar rol                     | **{Nombre} ahora es {rol}.** con la nota del retraso de hasta unos minutos.                                                                                                                                                                                                  |
| Cambiar contraseña              | **Contraseña actualizada. Cerramos tus otras sesiones.**                                                                                                                                                                                                                     |
| Borrar reseña ajena (admin)     | **Borraste la reseña de {nombre}.** El aviso vive fuera de las tarjetas (la borrada desaparece) y recibe el foco. Si era la última de la página, sale «Esta página de reseñas no existe» con enlace. El límite de 20 por minuto responde `429` con el aviso de espera común. |
| Copiar el enlace de un libro    | **Enlace copiado** sobre la portada, con el icono en ✓, unos 5 s y sin mover la tarjeta. Si el navegador no deja copiar, un aviso de error muestra el enlace para copiarlo a mano.                                                                                           |

- **Avisos (toasts):** abajo a la derecha en escritorio y abajo al centro en móvil; el éxito dura ~5 s y se puede cerrar; los errores **no desaparecen solos**. Un aviso nunca contiene la única vía para recuperarse de un error: ese camino vive en la página.
- **Sin actualización optimista** en préstamos, devoluciones y cambios de rol (el servidor decide). Sí se usa la **invalidación de consultas** para refrescar lo afectado. **Favoritos sí es optimista** (sección 1): no hay stock ni reglas en juego, y `PUT` y `DELETE` son idempotentes.
- **Doble clic:** mientras una acción está en curso, el botón pasa a "cargando" y se ignoran los clics siguientes. La garantía real contra duplicados es el índice único de la API.

## 10. Pantallas clave

| Pantalla                        | Propósito               | Contenido                                                                                                                                                                                                                                                                                  | Acción principal     |
| ------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| Catálogo (`/`)                  | Encontrar un libro      | Búsqueda, filtros, franja de préstamos y filas (sección 5), cuadrícula de tarjetas, paginación                                                                                                                                                                                             | Pedir prestado       |
| Recién agregados (`/recientes`) | Ver las novedades       | Los 9 últimos libros con las tarjetas del catálogo, del más nuevo al más antiguo, y «Volver al catálogo»                                                                                                                                                                                   | Pedir prestado       |
| Detalle de libro                | Decidir y pedir         | Portada, título, autor, ISBN, géneros, préstamo (ejemplares y fecha de devolución si ya lo tiene), descripción, valoración, tu reseña y reseñas                                                                                                                                            | Pedir prestado       |
| Autores                         | Explorar por autor      | Búsqueda y lista con «N libros» por autor; cada autor lleva al catálogo filtrado (`/?autorId=`)                                                                                                                                                                                            | Ver libros del autor |
| Mis préstamos                   | Saber qué tengo         | Lista con filtros "Todos / Activos / Vencidos"; cada fila: libro, "Vence el…" y estado (`vencido` lo calcula la API); resumen "Te quedan {n} de {max}"                                                                                                                                     | (informativa)        |
| Favoritos                       | Reencontrar lo guardado | Las mismas tarjetas del catálogo, el más reciente primero, con el total y paginación. Al quitar un corazón baja el total, pero la tarjeta se queda hasta salir o recargar: un clic por error se corrige ahí mismo y el foco no se pierde                                                   | (el corazón)         |
| Mi perfil                       | Gestionar la cuenta     | Nombre y correo, cambiar contraseña, cerrar sesión en todos, eliminar cuenta                                                                                                                                                                                                               | Guardar cambios      |
| Mostrador                       | Atender en persona      | Paso 1: buscar lector. Paso 2: ver sus préstamos activos con "{n} de {max}" y **Devolver** por fila. Paso 3: buscar libro disponible y **Prestar a {nombre}**. En escritorio, dos paneles; en móvil, pasos.                                                                                | Prestar / Devolver   |
| Préstamos vencidos              | Saber a quién reclamar  | Los de todos los lectores, del más atrasado al más reciente, con el total: portada, libro, "Venció el…" (sin la píldora: lo están todos), la persona (enlace al Mostrador, donde está su correo) y **Devolver**. El aviso del resultado queda fijo arriba al desplazarse                   | Devolver             |
| Gestión de libros y autores     | Mantener el catálogo    | Tabla con buscar, crear, editar (todo menos los ejemplares y la portada: al editar se pide primero el libro entero, porque la lista no trae la descripción), actualizar ejemplares (parte del número actual, no del de la lista), poner o quitar la portada, eliminar (solo administrador) | Agregar libro        |
| Gestión de géneros              | Ordenar el catálogo     | Lista completa con «N libros» (enlace al catálogo filtrado), crear, renombrar (avisa en cuántos libros se verá) y eliminar (solo administrador y solo los que no tienen libros: en los demás no se muestra el botón)                                                                       | Agregar género       |
| Usuarios                        | Administrar personas    | Tabla con búsqueda y filtro por rol, cambio de rol, eliminar                                                                                                                                                                                                                               | Cambiar rol          |
| Auditoría                       | Revisar actividad       | Línea de tiempo con filtro por acción y por quien la hizo, fecha y hora, **Cargar más**; el `detalle` se muestra legible según la acción                                                                                                                                                   | (informativa)        |

Notas:

- El personal que quiere "sus" préstamos debe enviar su propio `usuarioId`; la pantalla "Mis préstamos" lo hace siempre.
- Los datos de otras personas (correo, nombre) solo aparecen en pantallas de personal.
- "Vence pronto" **no** se calcula en el cliente: la interfaz solo usa el booleano `vencido`. Si se quiere un aviso previo, se pide a la API.

## 11. Movimiento

- Transiciones de 150 a 200 ms (hover, abrir diálogos, aparición de avisos). Nada decorativo ni que bloquee.
- Se respeta `prefers-reduced-motion`: sin animaciones de desplazamiento ni escalado, solo cambios de opacidad.
- Los esqueletos pulsan suavemente (y se quedan quietos con movimiento reducido).

## 12. Checklist de UX por PR

- [ ] ¿Tiene los cuatro estados (cargando, vacío, error, datos) y el vacío se distingue de la búsqueda sin resultados?
- [ ] ¿Un error de carga nunca se ve como "no hay datos"?
- [ ] ¿Hay un solo botón primario y las acciones destructivas piden confirmación con el nombre del recurso?
- [ ] ¿Los textos cumplen la voz (sentido de oración, verbo primero, sin "por favor" ni "exitosamente") y el vocabulario fijo?
- [ ] ¿Los errores salen del traductor central y nunca se decide por el texto de `message`?
- [ ] ¿Funciona a 360 px, con teclado y sin hover?
- [ ] ¿Se revisó en modo claro y en modo oscuro?
- [ ] ¿Filtros, orden y página están en la URL?
- [ ] ¿Se ocultaron las acciones que el rol nunca podrá hacer y se explicaron las que no puede hacer ahora?
