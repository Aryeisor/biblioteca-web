<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# biblioteca-web (Nexo Literario)

Frontend de `biblioteca-API` (Express 5, PostgreSQL, Redis, JWT). Next.js 16 + React 19 + TypeScript estricto + Tailwind 4. Idioma del proyecto: español (código de dominio, commits, textos de interfaz).

## Antes de escribir código

1. Lee la guía de `node_modules/next/dist/docs/` que corresponda (este Next no es el de tu entrenamiento).
2. Lee el documento que aplique en `docs/`:
   - `docs/arquitectura-frontend.md`: estructura, capa de acceso a la API, sesión, permisos, calidad.
   - `docs/seguridad-frontend.md`: amenazas, reglas de código, CSP.
   - `docs/diseno/paleta-colores.md`: tokens de color, botones, tipografía.
   - `docs/diseno/ux-ui.md`: voz, textos, estados, catálogo de mensajes de error.
   - `docs/diseno/accesibilidad.md`: reglas WCAG 2.2 AA y checklist.
3. Orden de autoridad para el contrato de la API: código del backend > `docs/openapi.yaml` (copia en `.md/`) > `api-guia-frontend.md` > brief.
4. Si algo contradice un documento de `docs/`, se avisa y se decide; no se improvisa.

## Comandos

`npm run dev` (puerto 3001), `build`, `start`, `lint`, `typecheck`, `format`, `format:check`, `test` (Vitest, una pasada) y `test:watch`. `api:tipos` llega en F1.2. Antes de abrir un PR deben pasar `lint`, `format:check`, `typecheck`, `test` y `build`. El servidor de desarrollo usa el puerto **3001** y se abre siempre como `http://localhost:3001` (nunca `127.0.0.1`: CORS solo admite la dirección exacta).

## Estructura y dependencias

`src/app` (rutas delgadas) → `src/features/<dominio>` → `src/shared` (`api`, `auth`, `ui`, `forms`, `lib`); `src/config/env.ts`. La dependencia va solo en esa dirección: `shared` no importa de `features`, y una feature no importa de otra. Sin archivos barril (`index.ts` que reexportan).

## Reglas que no se rompen

- **Un solo cliente HTTP** (`shared/api/cliente.ts` en el navegador, `servidor.ts` con `server-only` para rutas públicas). Nadie llama a `fetch` contra la API fuera de ahí.
- **Tipos de la API generados** (`npm run api:tipos` → `shared/api/esquema.ts`). No se escriben a mano ni se editan.
- **Errores:** se decide por `code` y, si falta, por estado y operación; **nunca por `message`**. Todos los textos salen de `shared/api/errores.ts`.
- **Permisos:** una sola función `puede(rol, accion)`. No se comparan roles con texto suelto en los componentes. Ocultar un botón no es seguridad: la API decide.
- **Token de acceso solo en memoria.** Nada de `localStorage`, `sessionStorage` ni cookies escritas desde JS para sesión.
- **Prohibido** `dangerouslySetInnerHTML`, `eval` y `new Function`. Todo texto se muestra como texto. Única excepción: el script constante del tema (`shared/tema/script-tema.tsx`), que no interpola ningún dato.
- **Redirecciones** (`?volverA=`): solo rutas internas que empiecen por `/` y no por `//` ni `/\`.
- **Sin Server Actions contra la API.** Solo `/auth/*` pasa por Next (`rewrites` en `next.config.ts`), para que la cookie de refresco (`SameSite=Strict`, `Path=/auth`) sea del mismo sitio. El resto de la API se llama directo: no se agregan más rewrites ni un proxy `/api`.
- **Al cerrar sesión** se limpia la caché de TanStack Query y el token en memoria.
- **Colores solo con tokens semánticos** (`bg-card`, `text-foreground`, `border`…). Nunca valores hex ni escalas primitivas dentro de componentes.
- **Estados con texto e icono**, nunca solo color. Cuatro estados en toda vista de datos (cargando, vacío, error, datos).
- **Filtros, orden y página en la URL.**
- **Sin actualizaciones optimistas** en préstamos, devoluciones ni cambio de rol.
- **No se duplica:** si algo se repite por segunda vez, se busca el módulo compartido antes de copiarlo.

## Next 16 de este proyecto

`cacheComponents: true` y `partialPrefetching: true`: los datos de runtime (`searchParams`, `cookies`, `params`) se leen dentro de `<Suspense>`; el caché explícito usa `'use cache'` con `cacheLife`. `middleware` se llama `proxy.ts`. La CSP va fija en `next.config.ts` (`headers()`), sin nonce.

## Flujo de trabajo (del brief)

- `main` está protegida: una rama por PR, nunca se trabaja sobre `main`.
- Conventional Commits en español (`feat: …`, `fix: …`, `docs: …`).
- **El estudiante hace el git** (ramas, commits, push, PR). El agente propone nombres y mensajes, no ejecuta.
- Se respeta la terminación de línea de cada archivo existente (muchos son CRLF en Windows).
- Antes de dar algo por hecho: lint, typecheck, test y build pasan; lo que no se ejecutó se dice.
- Fases: F1 base → F2 sistema de diseño → F3 acceso → F4 catálogo y préstamos → F5 personal y administración → F6 endurecimiento.

## Lo que el agente nunca hace sin pedirlo

Borrar la carpeta `.md/` (es la guía de desarrollo del estudiante), tocar el backend, instalar dependencias que no estén en la arquitectura, subir secretos o `.env`, ni editar el bloque `nextjs-agent-rules` de arriba (lo regenera `next dev`).

## Tests

- Vitest + Testing Library. Cada test vive junto a su archivo: `algo.ts` → `algo.test.ts`.
- Se prueba el comportamiento que ve la persona (texto, rol, nombre accesible), no clases CSS ni detalles internos.
- Buscar elementos como lo hace un lector de pantalla: `getByRole`, `getByLabelText`. `getByTestId` es el último recurso.
- Los tests corren en Node. Un test que renderiza componentes empieza con `// @vitest-environment jsdom`.
- La zona horaria de los tests es America/Bogota (`tests/zona-horaria.ts`), en local y en el CI.
- Los Server Components async y los flujos con la API real se prueban con Playwright, no con Vitest.
- Playwright (`e2e/`, `npm run e2e`): necesita biblioteca-API corriendo. En el CI corre en `.github/workflows/e2e.yml` contra la base `biblioteca_e2e` (seed: `npm run db:e2e` en el backend) y el build de producción.
  Cada ejecución crea una cuenta nueva y el test de préstamo devuelve el libro al final (deja el stock igual).
  Las cuentas de bibliotecario y de administrador van en `.env.e2e.local` (plantilla: `.env.e2e.example`). Sin ellas, sus tests se saltan.
- Accesibilidad automática con axe (`e2e/accesibilidad.spec.ts`) en tema claro y oscuro. No reemplaza probar con teclado.
