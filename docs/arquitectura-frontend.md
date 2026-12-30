# Arquitectura del frontend: biblioteca-web

Decisiones de arquitectura del frontend de `biblioteca-API`. Se escribió antes del código (2026-12-02) y se actualiza en el mismo PR que cambie una decisión.

**Fuentes de verdad, en orden:** el código de la API → `biblioteca-API/docs/openapi.yaml` → `api-guia-frontend.md` → este documento. Para Next.js, la documentación instalada en `node_modules/next/dist/docs/` (ver `AGENTS.md`).

## 1. Versiones verificadas

| Paquete     | Versión | Nota                                                      |
| ----------- | ------- | --------------------------------------------------------- |
| next        | 16.4.6  | App Router; `middleware.ts` ahora se llama `proxy.ts`     |
| react       | 19.3.0  |                                                           |
| tailwindcss | 4.3.3   | Configuración en CSS (`@theme`), sin `tailwind.config.js` |
| Node.js     | 22      | Igual que el backend                                      |

`next.config.ts` tiene activados `cacheComponents` y `partialPrefetching`: los datos **no se cachean salvo que se pida** (`'use cache'` + `cacheLife`), y todo lo que lee la petición (`searchParams`, `cookies()`, `params`) va dentro de un `<Suspense>`.

## 2. Decisiones

| #   | Decisión                                                                                                        | Alternativa descartada                                | Por qué                                                                                                                                                     |
| --- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | **Sesión en el cliente:** el navegador llama a la API; access token en memoria y refresh en la cookie de la API | BFF (Next guarda la sesión y hace de proxy)           | Es el contrato que la API ya implementa y prueba (rotación, `REFRESH_EN_CURSO`, reuso). Un BFF obligaría a reimplementar la rotación en el servidor de Next |
| D2  | **Catálogo público renderizado en el servidor** (Server Components)                                             | Todo en el cliente                                    | No necesita token; carga más rápido, es indexable y funciona sin JavaScript                                                                                 |
| D3  | **Código en `src/`** organizado **por funcionalidad** (`features/`)                                             | `app/` en la raíz y carpetas por tipo                 | Separa el código de la configuración. Cada dominio tiene todo lo suyo en un solo lugar                                                                      |
| D4  | **Tipos generados desde `openapi.yaml`** con `openapi-typescript`                                               | Copiarlos a mano de la guía                           | Una sola fuente: si cambia el contrato, se regenera y TypeScript señala lo que se rompió                                                                    |
| D5  | **TanStack Query** para los datos de las páginas con sesión                                                     | `useEffect` + `useState` a mano                       | Caché, deduplicación, reintentos, "cargar más" con cursor e invalidación tras prestar o devolver, sin reescribirlos en cada pantalla                        |
| D6  | **Sin store global** (Redux, Zustand)                                                                           |                                                       | YAGNI: el estado del servidor vive en TanStack Query, los filtros en la URL y la sesión en un contexto                                                      |
| D7  | **Sin Server Actions contra la API**                                                                            |                                                       | Se ejecutan en el servidor de Next, que no tiene el token (D1)                                                                                              |
| D8  | **Solo `/auth/*` pasa por Next** (`rewrites`); el resto de la API se llama directo                              | Reenviar toda la API, o la cookie con `SameSite=None` | Publicadas en dominios distintos, la cookie `SameSite=Strict` no viajaría a la API. Sin prefijo, porque la cookie tiene `Path=/auth`                        |
| D9  | Frontend en el **puerto 3001**; siempre `localhost`, nunca `127.0.0.1`                                          |                                                       | La API usa el 3000, y su CORS solo admite la dirección exacta                                                                                               |

## 3. Estructura de carpetas

```
biblioteca-web/
├── AGENTS.md · CLAUDE.md          reglas para agentes de código
├── docs/                          este documento, seguridad y docs/diseno/
├── public/
└── src/
    ├── app/                       SOLO rutas: page, layout, loading, error, not-found
    │   ├── layout.tsx             raíz: <html lang="es">, fuentes, proveedores
    │   ├── (publico)/             /, /recientes, /libros/[id], /autores
    │   ├── (auth)/                /login, /registro
    │   ├── (cuenta)/              /mis-prestamos, /favoritos, /perfil  (con sesión)
    │   └── (panel)/panel/         /panel y sus secciones: mostrador, vencidos, libros, autores, generos (bibliotecario, admin);
    │                              usuarios, auditoria (admin)
    ├── features/                  un módulo por dominio de la API
    │   ├── libros/
    │   │   ├── api.ts             llamadas tipadas a la API (navegador)
    │   │   ├── api.servidor.ts    lecturas públicas desde Server Components ('server-only')
    │   │   ├── queries.ts         hooks de TanStack Query + fábrica de query keys
    │   │   ├── schemas.ts         Zod de los formularios
    │   │   └── components/
    │   ├── autores/  generos/  prestamos/  favoritos/  usuarios/  auth/  auditoria/  configuracion/
    ├── shared/
    │   ├── api/                   núcleo HTTP, cliente del navegador, errores, query(), tipos generados
    │   ├── auth/                  SesionProvider, useSesion, permisos
    │   ├── ui/                    componentes base (shadcn/ui), sin lógica de negocio
    │   ├── forms/                 integración RHF + errores de la API por campo
    │   └── lib/                   utilidades puras (fechas, formato)
    └── config/
        └── env.ts                 variables validadas con Zod al arrancar (fail fast)
```

**Reglas de dependencia (en una sola dirección):** `app` → `features` → `shared`.

- `shared/` nunca importa de `features/` ni de `app/`.
- Una feature no importa los archivos internos de otra; si dos la necesitan, el código sube a `shared/`.
- Los archivos de `app/` son delgados: leen params, componen componentes de `features/` y definen metadatos. Sin lógica de negocio.
- Sin archivos barril (`index.ts` que reexportan todo): rompen el tree-shaking y crean ciclos. Se importa del archivo concreto.

## 4. Server vs Client Components

| Pantalla                         | Tipo                                          | Datos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catálogo (`/`), autores          | Server; filtros dentro de `<Suspense>`        | `api.servidor.ts` con `'use cache'` + `cacheLife`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Detalle de libro                 | Server + "isla" cliente para "Pedir prestado" | Libro en el servidor (datos, géneros enlazados al filtro, descripción como texto plano y resumen de reseñas); lista pública de reseñas en su propio `<Suspense>` (`?resenas=N`, 5 por página); el botón y «mi reseña» (`MiResena`: crear, editar, borrar con TanStack Query, en su propia tarjeta que compone la página) usan la sesión del cliente; el admin ve «Borrar reseña de X» en las reseñas ajenas (`puede(rol, 'moderar_resenas')`, `ZonaModeracion` guarda el aviso fuera de la lista; un 404 al borrar cuenta como éxito) |
| Login, registro                  | Client (formularios)                          | Cliente del navegador                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Mis préstamos, favoritos, perfil | Client                                        | TanStack Query                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Mostrador, gestión, admin        | Client                                        | TanStack Query                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

- Los géneros del filtro se leen con `connection()` antes de `listarGeneros()`: sin ella Next los pediría al compilar y, sin API (CI), guardaría la lista vacía en la página. Llevan también `cacheTag('libros')`, porque traen `libros_count`: un género sin libros no se ofrece en el filtro, y uno con menos de 2 no ocupa una fila del inicio.
- Portadas (`PortadaLibro` y, dentro, `ImagenPortada`): la API entrega WebP en dos tamaños, con direcciones que nunca cambian de contenido y caché de un año. Por eso se usa `<img>` y no `next/image`, que volvería a convertirlas y guardarlas en el servidor de Next. Solo la imagen es Client Component, porque necesita `onError`: una respuesta en caché puede traer la dirección de una portada ya borrada. Al montarse revisa además si ya había fallado, porque el HTML llega antes que React.
- Subir una portada (`EditorPortada`): va directo del navegador a la API, con el archivo tal cual como cuerpo y su tipo en `Content-Type`; no pasa por una Server Action (D7). `useCambiarPortada` invalida `['libros']`, `['prestamos']` y `['favoritos']`, porque al cambiarla la API borra la imagen anterior y las listas en caché apuntarían a una dirección que ya no existe.
- Panel de géneros (`features/generos`): al crear, renombrar o eliminar se vacían dos cachés distintas. `refrescarGeneros` (Server Action) vacía las etiquetas `generos` y `libros` de Next, y las mutaciones invalidan `['generos']` y `['libros']` de TanStack Query. El prefijo `['generos']` alcanza las casillas del formulario de libro sin que una feature importe a la otra.
- Favoritos (`features/favoritos`): una sola petición a `GET /favoritos/ids` (tope de 1000 en la API) pinta todos los corazones; cada tarjeta lee su valor con `select`. La página pasa el corazón a la tarjeta con la prop `accion`. El cambio es optimista porque es barato y reversible: si falla se deshace solo ese libro y, tras el último cambio en curso, se vuelven a leer los ids. Los clics rápidos van en fila por libro (`scope`) en vez de deshabilitar el botón, como sugería la guía de la API: así no se ignora a quien se arrepiente en una red lenta. `networkMode: 'always'`: sin conexión falla y se deshace; por defecto TanStack Query dejaría el cambio en pausa, con el corazón marcado y sin aviso.
- Página `/favoritos`: `MisFavoritos` consigue los datos y `app/(cuenta)/favoritos/favoritos.tsx` le pasa cómo dibujarlos (las tarjetas son de `libros`). La lista se lee al entrar y no se relee mientras se está en ella (ni tras quitar un corazón, ni al volver a la ventana, ni al recuperar la conexión): la tarjeta quitada se queda para poder arrepentirse, y el total baja porque sale de los ids. Al confirmarse un marcado se descartan las listas que no tienen ese libro, por si se leyeron antes de guardarse. Límite conocido: la paginación es por número; si se quitan N libros en la página 1, los N siguientes suben y se saltan al pasar a la 2.
- Franja de préstamos (`AvisoPrestamos`): viene del navegador, porque depende de la sesión, y la página la pasa a `FilasInicio` con la prop `aviso`. Usa la misma consulta que el detalle (`usePrestamosActivos`): pedir un libro la pone al día. No reserva espacio, porque el servidor no sabe si la persona tiene préstamos.
- Inicio con filas (`FilasInicio`): solo en `/` sin filtros, en la página 1 y con el orden normal (`esInicio`). «Más leídos» y tres géneros (los que más se repiten entre los más leídos, `generosDestacados`) vienen del servidor. Los géneros se leen a la vez y comparten `<Suspense>`, porque `repartirSinRepetir` quita de cada fila los libros que ya salieron en las anteriores (se piden 12 por género para que alcancen); «Tus favoritos» viene del navegador porque depende de la sesión, y la página la pasa como `children`. Filas y catálogo comparten un `<Suspense>` exterior: si el catálogo se dibujara antes, las filas lo empujarían hacia abajo. «Recién agregados» (`listarRecientes`) ordena por `id` descendente, porque la API no expone la fecha de creación, y no entra en el reparto: puede repetir libros. Su «Ver más» abre `/recientes` (`LibrosRecientes`, 9 libros) y no un orden del catálogo: allí mandan los filtros, el total y la paginación, y un tope escondería libros. `listarPopulares`, `listarRecientes` y `listarLibrosDeGenero` usan `cacheLife('minutes')`: las filas no muestran `stock`, así que no necesitan el caché de segundos del catálogo, y visitar el inicio no multiplica las peticiones a la API. La fila de favoritos tiene su propia clave (`recientes`): marcar un corazón no la relee, porque movería la página bajo el mouse; se actualiza al volver al inicio.
- Reseñas: `refrescarLibros` invalida toda la etiqueta `libros` por una reseña. Deuda conocida: si el catálogo crece, añadir una etiqueta por libro (`libro-{id}`) además de `libros`.
- `'use client'` va en las hojas (el formulario, el botón), no en el layout ni en la página entera.
- Caché del catálogo: `autores` con `cacheLife('hours')` y también `cacheTag('libros')`, porque cada autor trae `libros_count` (quien edita lo ve al instante; el resto, hasta que venza el caché); `libros` con `cacheLife('seconds')`, porque muestra `stock`. Aun así la interfaz maneja el `409` sin stock. Se mide y se ajusta en F4.
- `GET /config` solo cambia al reiniciar la API: `cacheLife('hours')`.
- **Con varias instancias de la web**, `'use cache'` guarda en la memoria de cada una y `updateTag` solo vacía la suya. El stock se corrige solo en segundos; autores y géneros (caché de horas) podrían verse viejos más tiempo. Si llega a notarse, el paso siguiente es `'use cache: remote'` en las funciones de minutos y horas: comparte la caché entre instancias, con costo en la plataforma.
- `cacheLife('seconds')` es `stale` 30 s, `revalidate` 1 s y `expire` 1 min (no "1 segundo"). Lista y detalle de libros llevan `cacheTag('libros')`. Tras prestar, la Server Action `refrescarLibros` (`features/libros/acciones.ts`) llama a `updateTag('libros')`: quien hizo el cambio ve el stock real de inmediato. Esa acción no llama a la API ni usa el token (no contradice D7). Los cambios hechos fuera (otros usuarios, la base de datos) se ven en la segunda recarga o al minuto.

## 5. Capa de acceso a la API (`shared/api/`)

| Archivo       | Responsabilidad                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `esquema.ts`  | **Generado** por `npm run api:tipos` desde `../biblioteca-API/docs/openapi.yaml`. No se edita a mano. Se commitea                                                 |
| `tipos.ts`    | Alias legibles: `type Libro = components['schemas']['Libro']`, etc.                                                                                               |
| `errores.ts`  | `class ErrorApi extends Error` con `status`, `code?`, `errores?`, `requestId?`, `reintentarEn?`. Nunca objetos planos (es la lección del `AppError` del backend)  |
| `nucleo.ts`   | Destino de cada petición (`/auth` por esta app, el resto directo: D8), `query()` (omite vacíos), parseo de respuestas, `204` sin cuerpo y conversión a `ErrorApi` |
| `cliente.ts`  | Navegador: token en memoria, `credentials: 'include'`, un solo refresh a la vez, reintento único ante `TOKEN_EXPIRADO`, `409 REFRESH_EN_CURSO`                    |
| `servidor.ts` | Servidor: solo rutas públicas, sin token. Lleva `import 'server-only'`                                                                                            |

- Ningún componente llama a `fetch` directamente: siempre `features/*/api.ts`, que usa `cliente.ts` o `servidor.ts`.
- **Cambio de contrato:** un PR del backend que modifique `openapi.yaml` implica, en el frontend, `npm run api:tipos` y que `typecheck` quede en verde.
- Los tipos generados son una promesa en compilación. Validar las respuestas con Zod en ejecución se decide en F5.

## 6. Sesión (`shared/auth/`)

`SesionProvider` (Client Component en el layout raíz) expone un estado con tres valores posibles:

```ts
type EstadoSesion =
  { estado: 'cargando' } | { estado: 'anonimo' } | { estado: 'autenticado'; usuario: Usuario };
```

1. **Al arrancar:** `POST /auth/refresh` → si da 200, `GET /auth/me` → `autenticado`; si da 401, `anonimo`.
2. **Login:** guardar el token → `GET /auth/me`.
3. **Logout, `SESION_INVALIDA` o `404` en `/auth/me`:** borrar el token, limpiar la caché de TanStack Query → `anonimo`.
4. **Cambio de rol detectado** en `/auth/me`: llamar a `/auth/refresh` para que el token lleve el rol nuevo.
5. **Rutas protegidas:** el layout de `(cuenta)`, `(personal)` y `(admin)` muestra un esqueleto mientras `cargando`, manda a `/login?volverA=<ruta>` si `anonimo` y muestra "No tienes permiso" si el rol no alcanza. **Es UX: la seguridad real es el `401`/`403` de la API.**
6. **Hidratación:** el servidor siempre dibuja `cargando`. Un bloque que llega tarde por un `<Suspense>` (el menú y la acción de préstamo en `/libros/[id]`) puede hidratarse cuando ya se sabe quién es la persona, y su primer render no coincidiría con el HTML (error #418 de React). Por eso `useSesion` responde `cargando` mientras el bloque se hidrata (`useHidratado`), y los componentes no tienen que protegerse uno a uno.

## 7. Permisos (`shared/auth/permisos.ts`)

Un solo módulo refleja la matriz RBAC (`rbac-matriz-permisos.md`):

```ts
puede(rol, 'eliminar_del_catalogo'); // true solo para admin
puede(rol, 'moderar_resenas'); // borrar reseñas ajenas: solo admin
```

- Prohibido escribir `rol === 'admin'` suelto en los componentes.
- Las reglas de propiedad ("solo los suyos") no se replican: las aplica la API, y la interfaz pide los datos ya filtrados (`usuarioId` = el propio).

## 8. Dónde vive cada tipo de estado

| Estado                           | Dónde                                                            |
| -------------------------------- | ---------------------------------------------------------------- |
| Datos de la API                  | TanStack Query (cliente) o Server Components                     |
| Filtros, búsqueda, orden, página | **URL** (`searchParams`): se comparten y sobreviven a la recarga |
| Sesión                           | `SesionProvider`                                                 |
| UI local (modal abierto, input)  | `useState` en el componente                                      |

Query keys con una fábrica por feature (`prestamosKeys.lista(filtros)`), para invalidar sin strings repetidos.

## 9. Formularios

React Hook Form + Zod (desde F3 en login y registro; el resto de formularios en F5). Los esquemas de `features/*/schemas.ts` reproducen las reglas del contrato (longitudes, contraseña de 72 **bytes**). Un helper de `shared/forms/` traslada el `errores[]` de un `400` a `setError` de cada campo; los campos sin input (`body`, `id`) se muestran como error general. La validación del cliente es UX: la API valida siempre.

El autor de un libro (`CampoAutor`) se busca en la API (`GET /autores?q=`) en vez de cargar la lista: la API entrega 100 como máximo y el resto no se podría elegir. Al editar, el nombre sale del propio libro. No es una lista desplegable con búsqueda porque Radix no la trae y no se escriben a mano componentes complejos (`accesibilidad.md`, sección 4): son la caja de búsqueda compartida y botones.

## 10. Errores y estados de la interfaz

- Se decide por `code` y, si no existe, por el status (tabla de la guía, sección 10). Un solo traductor en `shared/api/errores.ts`.
- Cada lista tiene cuatro estados: cargando (esqueleto), vacío, error (con reintentar) y datos.
- `error.tsx` y `not-found.tsx` por grupo de rutas. Un `500` muestra el `requestId` para reportarlo.

## 11. Convenciones

- Dominio en español, igual que la API (`prestamos`, `usuarioId`); términos del framework en inglés (`page.tsx`, `useQuery`).
- Archivos en `kebab-case`; componentes en `PascalCase`; un componente por archivo.
- Exportaciones con nombre, salvo los archivos especiales de Next (`page`, `layout`...), que exigen `default`.
- Imports con `@/` (apunta a `src/`).
- Respuestas en `snake_case` y bodies en `camelCase`: es el contrato; no se renombran.

## 12. Calidad (se configura en F1)

- `tsconfig`: añadir `noUncheckedIndexedAccess` y `verbatimModuleSyntax`, quitar `allowJs`, `target` `ES2022`, alias `@/*` → `./src/*`.
- Prettier igual que el backend (`singleQuote`, `semi`, `tabWidth: 4` y 2 en Markdown/JSON/YAML, `printWidth: 100`, `trailingComma: all`, `endOfLine: auto`).
- Scripts: `dev` (`-p 3001`), `build`, `lint`, `typecheck`, `format`, `format:check`, `test`, `test:watch`, `api:tipos`.
- CI en GitHub Actions: lint, formato, tipos, tests (Vitest) y build.

## 13. Pendiente

- Comprobar en F1 las versiones de `openapi-typescript`, TanStack Query, Zod y React Hook Form al instalarlas.
- Validar las respuestas en ejecución con Zod: F5.
- Varias pestañas: hoy basta el manejo de `REFRESH_EN_CURSO`; sincronizar el logout entre pestañas (`BroadcastChannel`) se evalúa en F3.
