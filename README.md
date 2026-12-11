# Nexo Literario · biblioteca-web

Frontend de una **biblioteca con préstamos y paneles por rol** (lector, bibliotecario y administrador), construido con Next.js 16, React 19 y TypeScript estricto. Consume [biblioteca-API](https://github.com/Aryeisor/biblioteca-API), una API REST propia en Express, PostgreSQL y Redis.

[![CI](https://github.com/Aryeisor/biblioteca-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Aryeisor/biblioteca-web/actions/workflows/ci.yml)
[![E2E](https://github.com/Aryeisor/biblioteca-web/actions/workflows/e2e.yml/badge.svg)](https://github.com/Aryeisor/biblioteca-web/actions/workflows/e2e.yml)

**En resumen:** catálogo con búsqueda y filtros en la URL, préstamos con reglas reales (límite por persona, vencimiento, stock), mostrador para el bibliotecario, gestión de usuarios y auditoría para el administrador. Accesible (WCAG 2.2 AA, verificado con axe en tema claro y oscuro), con CSP y cabeceras de seguridad, y probado en tres niveles: unitario, componentes y E2E con la API real en GitHub Actions.

| Catálogo (claro)                                                     | Catálogo (oscuro)                                                        |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Catálogo en tema claro](docs/capturas/01-catalogo-claro.png)       | ![Catálogo en tema oscuro](docs/capturas/05-catalogo-oscuro.png)         |
| **Mostrador del bibliotecario**                                      | **Auditoría del administrador**                                          |
| ![Mostrador: préstamos de un lector](docs/capturas/04-mostrador.png) | ![Auditoría: línea de tiempo de eventos](docs/capturas/07-auditoria.png) |

<details>
<summary>Más capturas (detalle, préstamos, panel y móvil)</summary>

| Detalle de libro                                           | Mis préstamos                                        | Panel de gestión                                                        |
| ---------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Detalle de un libro](docs/capturas/02-detalle-libro.png) | ![Mis préstamos](docs/capturas/03-mis-prestamos.png) | ![Panel de gestión del administrador](docs/capturas/06-panel-admin.png) |

| Móvil: catálogo                                                | Móvil: menú                                            | Móvil: login                                             |
| -------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------- |
| ![Catálogo en el celular](docs/capturas/08-movil-catalogo.png) | ![Menú en el celular](docs/capturas/09-movil-menu.png) | ![Login en el celular](docs/capturas/10-movil-login.png) |

</details>

## Qué puede hacer cada rol

| Rol               | Funciones                                                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Visitante**     | Catálogo con búsqueda (sin importar tildes), filtro por disponibilidad y autor, orden y paginación. Todo vive en la URL: un filtro se comparte con un enlace. Detalle de libro y autores.         |
| **Lector**        | Pedir un libro prestado (con el límite de préstamos y la fecha de vencimiento a la vista), "Mis préstamos" con estado vencido o a tiempo, y perfil: datos, contraseña, tema y eliminar la cuenta. |
| **Bibliotecario** | **Mostrador:** busca a un lector, ve sus préstamos, recibe devoluciones y presta a su nombre. Gestión del catálogo: libros, ejemplares y autores.                                                 |
| **Administrador** | Todo lo anterior, más cambio de rol de usuarios y **auditoría**: línea de tiempo de quién hizo qué y cuándo, con filtros y carga por cursor.                                                      |

## Stack

| Capa                   | Tecnología                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| Framework              | Next.js 16 (App Router, `cacheComponents`, Server Actions), React 19                                  |
| Lenguaje               | TypeScript estricto (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`)                              |
| Estilos                | Tailwind CSS 4 con tokens semánticos (paleta OKLCH, tema claro y oscuro)                              |
| Componentes accesibles | Radix UI (menús, diálogos, pestañas, selectores)                                                      |
| Datos del servidor     | TanStack Query (caché, paginación por cursor, sin reintentos en 4xx)                                  |
| Formularios            | React Hook Form + Zod 4                                                                               |
| Contrato con la API    | Tipos generados desde `openapi.yaml` con openapi-typescript                                           |
| Tests                  | Vitest + Testing Library + user-event · Playwright + axe                                              |
| CI                     | GitHub Actions: lint, formato, tipos, tests y build en cada PR; E2E con Postgres, Redis y la API real |

## Arquitectura

```mermaid
flowchart LR
    subgraph Navegador
        UI[Componentes cliente<br/>TanStack Query]
        T[(Access token<br/>solo en memoria)]
    end
    subgraph Next.js
        RSC[Server Components<br/>'use cache' + cacheTag]
        SA[Server Actions<br/>updateTag]
    end
    subgraph biblioteca-API
        API[Express 5]
        PG[(PostgreSQL)]
        R[(Redis<br/>rate limiting)]
    end
    RSC -- lecturas públicas cacheadas --> API
    UI -- Bearer token --> API
    UI -. cookie httpOnly de refresh .-> API
    SA -- invalida la caché tras escribir --> RSC
    API --> PG
    API --> R
```

El código se organiza **por dominio** y las dependencias van en una sola dirección:

```
src/app        →  src/features/<dominio>  →  src/shared
(rutas, compone)   (libros, prestamos, ...)    (api, auth, forms, ui, lib)
```

- Una feature **nunca** importa otra: la página las compone con _slots_ o _render props_. Por ejemplo, la auditoría recibe una función `persona(id)` y es la página la que le pasa el componente de usuarios.
- Un único cliente HTTP para el navegador y otro para el servidor (`server-only`).
- Los errores se deciden por su `code` y su `status`, nunca por el texto del mensaje, y pasan por un solo traductor (`mensajeError`).
- Los permisos de la interfaz salen de una matriz (`puede(rol, accion)`) que es espejo de la del backend. Ocultar un botón no es seguridad: la API valida de nuevo cada petición.

Detalle completo en [`docs/arquitectura-frontend.md`](docs/arquitectura-frontend.md).

## Decisiones técnicas destacadas

- **Sesión sin tokens en `localStorage`.** El access token (15 min) vive solo en memoria. El refresh token es una cookie `httpOnly` con `SameSite=strict` y `Path=/auth`, y rota en cada uso. Varias peticiones que fallan a la vez comparten **un solo** refresh, porque la rotación invalida el anterior.
- **Leer lo recién escrito con caché.** Las lecturas públicas usan `'use cache'` con `cacheLife('seconds')`. Después de prestar o editar, una Server Action llama a `updateTag` para que el stock se vea al instante (`router.refresh()` solo no invalida esa caché).
- **Sin actualizaciones optimistas en préstamos ni en roles.** Prometer un préstamo que la API puede rechazar (sin stock, límite alcanzado) es peor que esperar 200 ms.
- **CSP sin nonce, a propósito.** Un nonce obliga a renderizar cada página en el momento y rompe el prerenderizado parcial. El costo es `'unsafe-inline'` en `script-src`. Aun así, la CSP bloquea scripts de otros dominios, `eval` en producción, `fetch` a cualquier servidor que no sea la API, iframes y formularios hacia otros sitios. Está documentado en [`docs/seguridad-frontend.md`](docs/seguridad-frontend.md).
- **Marca "hubo sesión".** Un visitante anónimo no llama a `/auth/refresh`. Detrás de una misma IP (una biblioteca, una oficina), los anónimos agotaban el límite de la API y las personas con sesión aparecían desconectadas.

## Calidad: lo que encontraron los tests

| Nivel       | Herramienta                  | Qué cubre                                                                                                                                                                                    |
| ----------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario    | Vitest                       | Redirección segura (`?volverA=`), matriz RBAC completa, traductor de errores, filtros de la URL, reglas de contraseña (bytes de bcrypt, emojis), fechas en la zona de Bogotá                 |
| Componentes | Testing Library + user-event | Login (401 sin revelar qué campo falló, 429, doble clic), diálogo de confirmación (el foco empieza en Cancelar), búsqueda con espera de 300 ms (reloj falso)                                 |
| E2E         | Playwright + axe             | Registro → pedir libro → Mis préstamos → devolución en el Mostrador; páginas públicas en escritorio y móvil; WCAG 2.2 AA en claro y oscuro; la CSP bloquea un script y un `fetch` inyectados |

Los tests encontraron **cinco bugs reales** que ninguna revisión visual había notado: un 404 que se perdía dentro de la caché de Next (el error se serializa y pierde su clase), enlaces que solo se distinguían por el color, iniciales con contraste 4.4:1 en modo oscuro, un refresh de sesión en cada carga y una prueba interna de Zod (`new Function`) que la CSP de producción reportaba como violación.

## Accesibilidad

- Navegación completa con teclado, anillo de foco de dos capas visible en los dos temas y enlace "Saltar al contenido".
- Objetivos táctiles de 44 px, `aria-current` en la navegación y avisos con `role="alert"` o `role="status"` según la urgencia.
- Errores de formulario enlazados al campo (`aria-describedby`); tablas reales en escritorio y tarjetas en móvil.
- Ningún estado se comunica solo con color: cada aviso lleva texto e icono.

Criterios en [`docs/diseno/accesibilidad.md`](docs/diseno/accesibilidad.md).

## Cómo correrlo

Requisitos: Node 22 y la API corriendo (ver [biblioteca-API](https://github.com/Aryeisor/biblioteca-API)).

```bash
npm ci
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:3000
npm run dev                    # http://localhost:3001 (usa "localhost", no 127.0.0.1)
```

| Script                                  | Qué hace                                                               |
| --------------------------------------- | ---------------------------------------------------------------------- |
| `npm run dev` / `build` / `start`       | Desarrollo, build de producción y servidor de producción (puerto 3001) |
| `npm run lint` · `format` · `typecheck` | ESLint, Prettier y TypeScript                                          |
| `npm test` · `test:watch`               | Vitest (una pasada o en modo observador)                               |
| `npm run e2e` · `e2e:ui`                | Playwright contra la API (ver `.env.e2e.example`)                      |
| `npm run api:tipos`                     | Regenera los tipos desde `../biblioteca-API/docs/openapi.yaml`         |
| `npm run capturas`                      | Regenera las capturas de este README con la base E2E del backend       |

## Documentación

| Documento                                                        | Contenido                                                         |
| ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| [`docs/arquitectura-frontend.md`](docs/arquitectura-frontend.md) | Capas, dependencias, cliente HTTP, caché y decisiones             |
| [`docs/seguridad-frontend.md`](docs/seguridad-frontend.md)       | Amenazas, defensas, CSP y checklist por PR                        |
| [`docs/diseno/ux-ui.md`](docs/diseno/ux-ui.md)                   | Navegación por rol, estados de carga, vacíos y error, vocabulario |
| [`docs/diseno/paleta-colores.md`](docs/diseno/paleta-colores.md) | Tokens OKLCH y contrastes medidos                                 |
| [`docs/diseno/accesibilidad.md`](docs/diseno/accesibilidad.md)   | Criterios WCAG 2.2 AA aplicados                                   |

## Limitaciones conocidas y próximos pasos

- `script-src` lleva `'unsafe-inline'` (ver la decisión de la CSP arriba).
- La auditoría pide el nombre de cada persona por separado: la API debería devolverlo con un `JOIN`.
- Los libros no tienen portada real todavía: se genera una con la inicial y un color estable.
- El E2E todavía no es un check obligatorio del merge: lo será cuando lleve unas semanas estable.

## Cómo se trabajó

Cada cambio entró por un Pull Request con Conventional Commits y CI en verde. `main` está protegida por un ruleset: no se puede hacer push directo ni force push. El proyecto avanzó por fases (base, sistema visual, sesión, catálogo y préstamos, paneles por rol, tests y endurecimiento), y cada fase cerró con un informe de lo construido, los errores encontrados y las decisiones tomadas.
