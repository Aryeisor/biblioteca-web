<p align="center">
  <img src="src/app/icon.svg" alt="" width="72" height="72">
</p>

<h1 align="center">Nexo Literario</h1>

<p align="center">
  Aplicación web de una biblioteca: catálogo, préstamos, reseñas y paneles de gestión por rol.<br>
  Next.js 16 · React 19 · TypeScript estricto · Tailwind CSS 4
</p>

<p align="center">
  <a href="https://github.com/Aryeisor/biblioteca-web/actions/workflows/ci.yml"><img src="https://github.com/Aryeisor/biblioteca-web/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Aryeisor/biblioteca-web/actions/workflows/e2e.yml"><img src="https://github.com/Aryeisor/biblioteca-web/actions/workflows/e2e.yml/badge.svg" alt="E2E"></a>
</p>

<p align="center">
  <strong><a href="https://nexo-literario.vercel.app">Ver la demo</a></strong><br>
  <sub>Está en planes gratuitos: si nadie la visitó en los últimos minutos, los libros pueden tardar cerca de un minuto en aparecer.</sub>
</p>

Este repositorio es el frontend. Consume [biblioteca-API](https://github.com/Aryeisor/biblioteca-API), una API REST propia hecha con Express 5, PostgreSQL y Redis.

- **Producto completo, no solo pantallas:** préstamos con límite por persona, vencimiento y stock; reseñas, favoritos y portadas; mostrador para el bibliotecario y auditoría para el administrador.
- **Accesible:** WCAG 2.2 AA como criterio, con revisión automática de axe en tema claro y oscuro.
- **Seguro por diseño:** access token solo en memoria, refresh token en cookie `httpOnly`, CSP y permisos por rol que la API vuelve a validar.
- **Probado en tres niveles:** 311 tests unitarios y de componentes, y 67 de punta a punta contra la API real en GitHub Actions.

**Contenido:** [Capturas](#capturas) · [Funciones por rol](#qué-puede-hacer-cada-rol) · [Stack](#stack) · [Arquitectura](#arquitectura) · [Decisiones técnicas](#decisiones-técnicas-destacadas) · [Calidad](#calidad-lo-que-encontraron-los-tests) · [Accesibilidad](#accesibilidad) · [Cómo correrlo](#cómo-correrlo) · [Despliegue](#despliegue) · [Documentación](#documentación) · [Próximos pasos](#limitaciones-conocidas-y-próximos-pasos)

## Capturas

| Inicio (claro)                                                                                          | Inicio (oscuro)                                                                                    |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| ![Inicio en tema claro, con los más leídos y los recién agregados](docs/capturas/01-catalogo-claro.png) | ![Inicio en tema oscuro](docs/capturas/05-catalogo-oscuro.png)                                     |
| **Detalle de un libro**                                                                                 | **Mostrador del bibliotecario**                                                                    |
| ![Detalle de un libro: portada, géneros, descripción y préstamo](docs/capturas/02-detalle-libro.png)    | ![Mostrador: préstamos activos de un lector, uno de ellos vencido](docs/capturas/04-mostrador.png) |

<details>
<summary><strong>Más capturas</strong>: lector, gestión y móvil</summary>

| Favoritos                                                                           | Mis préstamos                                                                                 |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![Libros favoritos de una lectora](docs/capturas/11-favoritos.png)                  | ![Mis préstamos, con uno a tiempo y uno vencido](docs/capturas/03-mis-prestamos.png)          |
| **Panel de gestión**                                                                | **Cambiar una portada**                                                                       |
| ![Panel de gestión del administrador](docs/capturas/06-panel-admin.png)             | ![Diálogo para cambiar o quitar la portada de un libro](docs/capturas/12-portada-dialogo.png) |
| **Valoración y reseñas**                                                            | **Auditoría**                                                                                 |
| ![Valoración media, formulario y reseñas de un libro](docs/capturas/13-resenas.png) | ![Auditoría: línea de tiempo de eventos](docs/capturas/07-auditoria.png)                      |

| Móvil: inicio                                                | Móvil: menú                                            | Móvil: inicio de sesión                                             |
| ------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------- |
| ![Inicio en el celular](docs/capturas/08-movil-catalogo.png) | ![Menú en el celular](docs/capturas/09-movil-menu.png) | ![Inicio de sesión en el celular](docs/capturas/10-movil-login.png) |

</details>

> Las personas de las capturas son ficticias. Las portadas pertenecen a sus autores y editoriales: aparecen solo para demostrar la aplicación y sus archivos no se distribuyen en este repositorio.

## Qué puede hacer cada rol

Cada rol suma lo suyo a lo del anterior.

| Rol               | Funciones                                                                                                                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Visitante**     | **Inicio** con los más leídos, los recién agregados y filas por género. **Catálogo** con búsqueda (sin importar tildes), filtros por disponibilidad, género y autor, orden y paginación, todo en la URL. Detalle del libro con su valoración y sus reseñas, y botón para compartirlo. |
| **Lector**        | Pedir un libro (con el cupo a la vista), "Mis préstamos" con los vencidos y el historial, y un aviso en el inicio. Favoritos. Escribir, editar y borrar su reseña de los libros que ha tenido prestados. Perfil: datos, contraseña, tema y eliminar la cuenta.                        |
| **Bibliotecario** | **Mostrador:** busca a un lector, ve sus préstamos, recibe devoluciones y presta a su nombre. **Vencidos:** quién no ha devuelto a tiempo, el más atrasado primero. **Catálogo:** libros, ejemplares, portadas, autores y géneros.                                                    |
| **Administrador** | Eliminar libros, autores y géneros, moderar reseñas y cambiar el rol de los usuarios. **Auditoría:** línea de tiempo de quién hizo qué y cuándo, con filtros y carga por cursor.                                                                                                      |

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
        RW["Rewrite de /auth"]
    end
    subgraph biblioteca-API
        API[Express 5]
        PG[(PostgreSQL)]
        R[(Redis<br/>rate limiting y caché)]
        F[(Portadas<br/>WebP en dos tamaños)]
    end
    RSC -- lecturas públicas cacheadas --> API
    UI -- Bearer token --> API
    UI -. cookie httpOnly de refresh .-> RW
    RW -.-> API
    SA -- invalida la caché tras escribir --> RSC
    API --> PG
    API --> R
    API --> F
    UI -- sube la portada --> API
```

El código se organiza **por dominio** y las dependencias van en una sola dirección:

```
src/app        →  src/features/<dominio>  →  src/shared
(rutas, compone)   (libros, prestamos, ...)    (api, auth, forms, ui, lib)
```

- Una feature **nunca** importa otra: la página las compone con _slots_ o _render props_. Por ejemplo, la tarjeta de un libro no conoce los favoritos: recibe una función `accion(libro)` y es la página la que le pasa el corazón.
- Un único cliente HTTP para el navegador y otro para el servidor (`server-only`).
- Los errores se deciden por su `code` y su `status`, nunca por el texto del mensaje, y pasan por un solo traductor (`mensajeError`).
- Los permisos de la interfaz salen de una matriz (`puede(rol, accion)`) que es espejo de la del backend. Ocultar un botón no es seguridad: la API valida de nuevo cada petición.

Detalle completo en [`docs/arquitectura-frontend.md`](docs/arquitectura-frontend.md).

## Decisiones técnicas destacadas

- **Sesión sin tokens en `localStorage`.** El access token (15 min) vive solo en memoria. El refresh token es una cookie `httpOnly` con `SameSite=strict` y `Path=/auth`, y rota en cada uso. `/auth/*` pasa por el dominio de la web (un `rewrite` de Next), para que esa cookie estricta funcione aunque la API esté publicada en otro dominio. Varias peticiones que fallan a la vez comparten **un solo** refresh, porque la rotación invalida el anterior.
- **Leer lo recién escrito con caché.** Las lecturas públicas usan `'use cache'` con `cacheLife('seconds')`. Después de prestar o editar, una Server Action llama a `updateTag` para que el stock se vea al instante (`router.refresh()` solo no invalida esa caché).
- **Optimista solo donde equivocarse es barato.** El corazón de favoritos cambia al instante y se deshace si la API falla. Los préstamos y los roles esperan la respuesta: prometer un préstamo que la API puede rechazar (sin stock, límite alcanzado) es peor que esperar un momento.
- **Las portadas van directo del navegador a la API.** No pasan por una Server Action ni por el servidor de Next. La API las convierte a WebP en dos tamaños, con direcciones que nunca cambian de contenido y caché de un año. Por eso se muestran con `<img>`: `next/image` las convertiría otra vez. Si una imagen falla, queda a la vista una portada generada con la inicial del título.
- **CSP sin nonce, a propósito.** Un nonce obliga a renderizar cada página en el momento y rompe el prerenderizado parcial. El costo es `'unsafe-inline'` en `script-src`. Aun así, la CSP bloquea scripts de otros dominios, `eval` en producción, `fetch` a cualquier servidor que no sea la API, iframes y formularios hacia otros sitios. Está documentado en [`docs/seguridad-frontend.md`](docs/seguridad-frontend.md).
- **Marca "hubo sesión".** Un visitante anónimo no llama a `/auth/refresh`. Detrás de una misma IP (una biblioteca, una oficina), los anónimos agotaban el límite de la API y las personas con sesión aparecían desconectadas.

## Calidad: lo que encontraron los tests

| Nivel       | Herramienta                  | Qué cubre                                                                                                                                                                                                                              |
| ----------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario    | Vitest                       | Redirección segura (`?volverA=`), matriz de permisos completa, traductor de errores, filtros de la URL, reparto de libros entre las filas del inicio, reglas de contraseña (bytes de bcrypt, emojis)                                   |
| Componentes | Testing Library + user-event | Login (401 sin revelar qué campo falló, 429, doble clic), confirmaciones (el foco empieza en Cancelar), búsqueda con espera de 300 ms (reloj falso), reseñas, favoritos y portadas                                                     |
| E2E         | Playwright + axe             | Registro → pedir un libro → favorito y reseña → devolución en el Mostrador; géneros y portadas desde el panel; páginas públicas en escritorio y móvil; WCAG 2.2 AA en claro y oscuro; la CSP bloquea un script y un `fetch` inyectados |

En la primera versión, los tests encontraron **cinco bugs reales** que ninguna revisión visual había notado: un 404 que se perdía dentro de la caché de Next (el error se serializa y pierde su clase), enlaces que solo se distinguían por el color, iniciales con contraste 4.4:1 en modo oscuro, un refresh de sesión en cada carga y una prueba interna de Zod (`new Function`) que la CSP de producción reportaba como violación.

## Accesibilidad

- Navegación completa con teclado, anillo de foco de dos capas visible en los dos temas y enlace "Saltar al contenido".
- Objetivos táctiles de 44 px, `aria-current` en la navegación y avisos con `role="alert"` o `role="status"` según la urgencia.
- Errores de formulario enlazados al campo (`aria-describedby`); tablas reales en escritorio y tarjetas en móvil.
- Ningún estado se comunica solo con color: cada aviso lleva texto e icono.

Criterios en [`docs/diseno/accesibilidad.md`](docs/diseno/accesibilidad.md).

## Cómo correrlo

Requisitos: Node.js 22 y Docker (para la API, PostgreSQL y Redis).

**1. La API.** Clona los dos repositorios en la misma carpeta:

```bash
git clone https://github.com/Aryeisor/biblioteca-API.git
git clone https://github.com/Aryeisor/biblioteca-web.git

cd biblioteca-API
cp .env.example .env
```

En `.env`, define `DB_PASSWORD`, un `JWT_SECRET` de 32 caracteres o más y `CORS_ORIGINS=http://localhost:3001`. Luego:

```bash
docker compose up -d --build   # http://localhost:3000
```

**2. El frontend:**

```bash
cd ../biblioteca-web
npm ci
cp .env.example .env.local
npm run dev                    # http://localhost:3001 (usa "localhost", no 127.0.0.1)
```

La base empieza sin libros y toda cuenta nueva es de lector. Para tener datos y una cuenta de cada rol, usa la base E2E de la API (pasos en [`.env.e2e.example`](.env.e2e.example)).

| Variable                   | Obligatoria | Para qué sirve                                                                                                       |
| -------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`      | Sí          | Dirección de la API, sin `/` final                                                                                   |
| `NEXT_PUBLIC_ARCHIVOS_URL` | No          | Origen de las portadas si no las sirve la API (almacén S3 o CDN). La CSP solo permite imágenes de ahí                |
| `NEXT_PUBLIC_SITIO_URL`    | Al publicar | Dirección pública de esta app, para la vista previa de los enlaces compartidos. Por defecto, `http://localhost:3001` |

Las tres se fijan al compilar: si las cambias, repite `npm run build`. Con la API en `https://`, el build falla si falta `NEXT_PUBLIC_SITIO_URL`. La portada de la vista previa sale de `ARCHIVOS_URL`, en biblioteca-API: al publicar también debe ser una dirección pública.

| Script                                  | Qué hace                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------ |
| `npm run dev` / `build` / `start`       | Desarrollo, build de producción y servidor de producción (puerto 3001)         |
| `npm run lint` · `format` · `typecheck` | ESLint, Prettier y TypeScript                                                  |
| `npm test` · `test:watch`               | Vitest (una pasada o en modo observador)                                       |
| `npm run e2e` · `e2e:ui`                | Playwright contra la API (ver `.env.e2e.example`)                              |
| `npm run api:tipos`                     | Regenera los tipos desde `../biblioteca-API/docs/openapi.yaml`                 |
| `npm run capturas`                      | Regenera las capturas con una copia temporal del catálogo y personas ficticias |

## Despliegue

La web (por ejemplo, en Vercel) y la API pueden estar en dominios distintos: `/auth/*` pasa por la web y el resto va directo a la API.

| Dónde | Variable                   | Valor                                                                                                                                   |
| ----- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Web   | `NEXT_PUBLIC_API_URL`      | Dirección `https://` de la API                                                                                                          |
| Web   | `NEXT_PUBLIC_SITIO_URL`    | Dirección pública de la web                                                                                                             |
| Web   | `NEXT_PUBLIC_ARCHIVOS_URL` | La misma que `ARCHIVOS_URL` en la API, si las portadas están en un almacén S3                                                           |
| API   | `CORS_ORIGINS`             | El origen exacto de la web, sin `/` final                                                                                               |
| API   | `TRUST_PROXY`              | Los proxies que cruza `/auth`, contando la web ([cómo comprobarlo](docs/seguridad-frontend.md#la-sesión-pasa-por-el-dominio-de-la-web)) |

- Las variables de la web se fijan al compilar: tras cambiar una, hay que volver a desplegar.
- Conviene desactivar las vistas previas por rama: su dirección no está en `CORS_ORIGINS`, y con las variables de producción usarían la base real.
- Node está fijado en 22, la versión que prueba el CI. Para subirla, se cambian juntos `package.json` y los workflows.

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
- La demo corre en planes gratuitos: la API se duerme tras 15 minutos sin visitas y la primera petición espera a que despierte.
- No se puede recuperar la contraseña por correo ni reservar un libro agotado: quedó fuera del alcance.
- La caché de lecturas públicas vive en la memoria de cada instancia de la web: con varias, un cambio de autores o géneros puede tardar en verse en todas.
- El E2E todavía no es un check obligatorio del merge: lo será cuando lleve unas semanas estable.

## Cómo se trabajó

Cada cambio entró por un Pull Request con Conventional Commits y CI en verde. `main` está protegida por un ruleset: no se puede hacer push directo ni force push. El proyecto avanzó por fases (base, sistema visual, sesión, catálogo y préstamos, paneles por rol, tests y endurecimiento), y cada fase cerró con un informe de lo construido, los errores encontrados y las decisiones tomadas.
