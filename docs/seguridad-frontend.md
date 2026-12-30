# Seguridad del frontend: biblioteca-web

Complementa `arquitectura-frontend.md`. Regla base: **la autorización vive en la API**; el frontend reduce la superficie de ataque y no filtra datos, pero nunca es la última barrera.

## 1. Amenazas y defensas

| Amenaza                                     | Riesgo en este proyecto                                                                | Defensa                                                                                                                                                                                  |
| ------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **XSS** (script inyectado)                  | El más grave: con XSS el atacante actúa como el usuario aunque no pueda leer la cookie | React escapa el texto por defecto; prohibido `dangerouslySetInnerHTML`; CSP (sección 3); dependencias revisadas                                                                          |
| Robo del access token                       | Medio                                                                                  | Solo en memoria (variable de módulo); nunca en `localStorage`, `sessionStorage`, la URL ni los logs. Dura 15 minutos                                                                     |
| Robo del refresh token                      | Bajo                                                                                   | Cookie `HttpOnly` (JavaScript no la lee), `SameSite=Strict`, `Path=/auth`; la API detecta el reuso                                                                                       |
| **CSRF**                                    | Bajo                                                                                   | `SameSite=Strict`, CORS con lista cerrada y token `Bearer` obligatorio en las mutaciones                                                                                                 |
| Clickjacking                                | Bajo                                                                                   | CSP `frame-ancestors 'none'`                                                                                                                                                             |
| **Redirección abierta** (`/login?volverA=`) | Medio: un enlace de phishing podría llevar a otro dominio después del login            | Aceptar solo rutas internas: empieza por `/` y no por `//` ni `/\`. Cualquier otra cosa va a `/`                                                                                         |
| Datos sensibles en la URL                   | Medio                                                                                  | En la URL solo filtros (`q`, `pagina`...). Nunca tokens, contraseñas ni emails de otros                                                                                                  |
| Exposición de secretos                      | Bajo                                                                                   | El frontend no tiene secretos. Todo `NEXT_PUBLIC_*` es público (va dentro del JavaScript); solo direcciones: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_ARCHIVOS_URL` y `NEXT_PUBLIC_SITIO_URL` |
| Cadena de suministro (npm)                  | Medio                                                                                  | `npm ci` con lockfile, `npm audit` en CI y una justificación en el PR para cada dependencia nueva                                                                                        |
| Fuga de información en errores              | Bajo                                                                                   | Mostrar `message` y `requestId`; nunca stacks ni la respuesta cruda                                                                                                                      |

## 2. Reglas para el código

1. El token solo lo toca `shared/api/cliente.ts`. Ningún componente lo lee ni lo pasa por props.
2. Al cerrar sesión (logout, `SESION_INVALIDA` o `404` en `/auth/me`) se borra el token **y** la caché de TanStack Query, para que el siguiente usuario del navegador no vea datos del anterior.
3. Los Server Components solo llaman a rutas públicas (`shared/api/servidor.ts`, con `import 'server-only'`).
4. Ocultar un botón por rol es estética. Cada pantalla protegida maneja igualmente el `401` y el `403` de la API.
5. Los enlaces externos llevan `rel="noopener noreferrer"`.
6. Los datos de la API se muestran como texto. Si algún día se interpreta HTML o Markdown, se sanitiza con una librería revisada.
7. La validación del cliente (Zod) es UX. Nunca se omite un campo "porque el cliente ya lo validó".
8. Rate limiting: ante un `429` se lee `Retry-After`, se muestra "Reintenta en N s" y el botón queda deshabilitado. Sin reintentos automáticos.
9. Los formularios de contraseña usan `autocomplete` correcto (`current-password`, `new-password`) para que funcionen los gestores de contraseñas.
10. Sin `console.log` de respuestas ni de errores con datos personales en el código que llega a producción.

### Marca "hubo sesión" (`nexo-hubo-sesion` en localStorage)

Lo único de la sesión que vive en `localStorage` es la marca `'1'`: "en este navegador hubo una sesión".
No es un token ni da acceso a nada; solo evita que cada visitante anónimo llame a `POST /auth/refresh`
en cada carga (la API lo limita a 60 por IP cada 15 minutos, y detrás de una misma IP los anónimos
agotaban el cupo de quienes sí tenían sesión). Se pone al recibir un token y se borra al cerrar sesión
o cuando el refresh responde 401. Un 429 o un 500 no la borran. Si alguien la falsifica, la API responde 401.

### La sesión pasa por el dominio de la web

El navegador llama a `/auth/*` en la propia web, y Next lo reenvía a la API (`rewrites`). Así la cookie es del
mismo sitio y conserva `SameSite=Strict` aunque la API esté en otro dominio. La API responde `/auth` con
`Cache-Control: private, no-store`, para que ningún intermediario guarde un token.

La API ve llegar esas peticiones desde el hosting de la web: `TRUST_PROXY` debe contar ese salto, o el límite
por IP trataría a todas las personas como una sola. Para comprobarlo, se inicia sesión y se compara la IP
pública propia con la `ip` que devuelve `GET /auditoria`.

**Riesgo aceptado:** quien llame directo a la API pasa por un proxy menos, así que puede inventar su IP
(`X-Forwarded-For`) y esquivar los límites por IP de login, registro y refresh. El límite por correo del login
(5 intentos cada 15 minutos) no depende de la IP y sigue protegiendo cada cuenta; el registro masivo no tiene
otra barrera. Cerrarlo exige que la API reconozca las peticiones que vienen de la web (un secreto compartido).

## 3. Cabeceras y Content Security Policy

**Hallazgo en la documentación de Next 16.4** (`node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`): un CSP con **nonce** obliga a renderizar todas las páginas de forma dinámica y **es incompatible con el prerenderizado parcial (PPR)** que activa `cacheComponents`. Por eso:

- **Decisión:** CSP sin nonce, definido en `headers()` de `next.config.ts`, con `connect-src` limitado al origen de la API.
- `script-src` lleva `'self' 'unsafe-inline'` (Next inserta scripts en línea, y también el script del tema).
- **SRI (`experimental.sri`) evaluado en F6 y descartado por ahora:** solo agrega hashes a los archivos `.js`; los `<script>` en línea que Next usa para enviar los datos de React siguen necesitando `'unsafe-inline'` o un nonce. Además es experimental. Se revisa cuando Next lo estabilice.
- En desarrollo se añade `'unsafe-eval'` (lo necesita el modo dev).
- `upgrade-insecure-requests` solo cuando la API va por HTTPS: en local convertiría `http://localhost:3000` en `https://` y rompería la conexión.
- **Implementado en F6.4** en `next.config.ts` (`headers()`), con `poweredByHeader: false`. Lo verifica `e2e/seguridad.spec.ts`: cabeceras presentes, cero violaciones al usar la app, y bloqueo real de un script y un `fetch` hacia otro dominio.

Política base:

```
default-src 'self';
script-src 'self' 'unsafe-inline';
style-src 'self' 'unsafe-inline';
img-src 'self' blob: data: <NEXT_PUBLIC_ARCHIVOS_URL, o la API si no está>;
font-src 'self';
connect-src 'self' <NEXT_PUBLIC_API_URL>;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
upgrade-insecure-requests;
```

Otras cabeceras: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`, `Cross-Origin-Opener-Policy: same-origin` y `X-Frame-Options: DENY` (respaldo de `frame-ancestors`). `Strict-Transport-Security` va en el proxy HTTPS del despliegue.

## 4. Checklist de seguridad por PR

- [ ] ¿Algún dato nuevo sale en la URL, un log o el `localStorage`?
- [ ] ¿Se usa `dangerouslySetInnerHTML` o se construye HTML a mano? (Única excepción aprobada: el script constante del tema en `shared/tema/script-tema.tsx`, sin datos interpolados.)
- [ ] ¿La pantalla maneja `401`, `403` y `429`?
- [ ] ¿Una dependencia nueva está justificada y `npm audit` queda limpio?
- [ ] ¿Alguna redirección usa un valor que viene de la URL? → validarlo como ruta interna.
- [ ] ¿Una variable nueva `NEXT_PUBLIC_*` es realmente pública?
