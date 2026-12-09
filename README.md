<div align="center">

<img src="docs/logo.png" alt="MF Tour" width="320">

**Sitio web de traslados privados y tours de día desde Santiago de Chile.**
Next.js 15 · Fastify · Prisma · PostgreSQL · TypeScript

</div>

![Home en escritorio](docs/hero.png)


Sitio de **MF Tour**, traslados privados y tours de día desde Santiago de Chile («Más que un viaje, una experiencia»).
Es la versión **básica y funcional** (frontend + backend) construida a partir de un prototipo HTML aprobado.
Todo lo que en el prototipo está entre `[corchetes]` (nombre, precios, teléfono, reseñas…) sigue como **placeholder**: no hay datos reales del negocio en este repo.

> Desarrollado con Claude Code (agentes) y verificado con pruebas automatizadas (Vitest), `tsc`, ESLint y pruebas manuales contra una base local.

## Stack

- **Monorepo pnpm**: `apps/web`, `apps/api`, `packages/shared`
- **Web**: Next.js 15 (App Router) + TypeScript, CSS portado del prototipo (sin Tailwind ni librerías de UI), fuentes locales con `next/font/local`
- **API**: Node + Fastify 5 + TypeScript + Prisma 6 + PostgreSQL + Zod
- **Shared**: tipos, esquemas Zod, precio referencial y armado del mensaje de WhatsApp (los usan web y API)

## Arquitectura

```mermaid
flowchart LR
  B[Navegador] -->|/ , /experiencias/slug , /cotizar , /admin| W[Next.js web :3101]
  B -->|/api/* (rewrite)| W
  W -->|proxy /api/*| A[Fastify API :4101]
  W -->|catálogo ISR 60 s| A
  A --> P[(PostgreSQL)]
  W -. si la API no responde .-> F[Datos del prototipo en @mftour/shared]
  S[packages/shared] --- W
  S --- A
```

- El navegador habla siempre con el mismo origen (`/api/*`, reescrito a la API): sin CORS y la cookie del admin queda en el sitio.
- El catálogo se lee desde la API con ISR; si falla, se usa el catálogo del prototipo.
- Al confirmar una cotización: primero `POST /quotes` y luego se abre `wa.me` con el mensaje. Si la API falla, WhatsApp se abre igual.

## Cómo correrlo en local

Requisitos: Node 22+, pnpm 9, PostgreSQL (con Docker: `pnpm db:up`).

```bash
pnpm install
cp .env.example apps/api/.env      # edita DATABASE_URL, SESSION_SECRET, ADMIN_USER, ADMIN_PASSWORD
echo "API_URL=http://localhost:4101" > apps/web/.env.local
pnpm db:migrate                    # aplica las migraciones
pnpm db:seed                       # carga el contenido del prototipo y crea el usuario admin
pnpm dev                           # API en :4101 y web en :3101
```

Con `docker-compose.yml` la base queda en `postgresql://mftour:mftour@localhost:5433/mftour_dev`.

Otros comandos: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`.
Capturas: `node scripts/capture.mjs <url> <salida.png> <ancho> [alto] [--full]` (Chrome headless por CDP).

## Variables de entorno

| Variable | Dónde | Descripción |
|---|---|---|
| `DATABASE_URL` | api | Conexión a PostgreSQL |
| `API_PORT` | api | Puerto de la API (4101) |
| `WEB_ORIGIN` | api | Origen permitido por CORS (http://localhost:3101) |
| `SESSION_SECRET` | api | Firma la cookie de sesión del admin (≥ 16 caracteres) |
| `ADMIN_USER`, `ADMIN_PASSWORD` | api (seed) | Usuario del dueño; se guarda con hash argon2 |
| `API_URL` | web | URL interna de la API (rewrite `/api/*` y lectura del catálogo) |

No hay secretos en el repo: solo `.env.example`.

## Endpoints

| Método y ruta | Descripción |
|---|---|
| `GET /catalog` | Todo el contenido que necesita el front, en una llamada |
| `POST /quotes/price` | Precio referencial (`{ key, passengers?, hasStop?, time? }`) |
| `POST /quotes` | Valida con Zod y guarda la cotización. Rate limit 10/min, honeypot `website` |
| `POST /admin/login`, `POST /admin/logout`, `GET /admin/me` | Sesión del dueño (cookie httpOnly firmada) |
| `GET /admin/quotes?status=&q=` | Lista de cotizaciones (las nuevas arriba), con filtro y búsqueda |
| `PATCH /admin/quotes/:id` | Cambia estado (`nuevo`, `contactado`, `confirmado`, `perdido`) y notas |
| `GET /health` | Estado |

## Rutas del front

`/` (home completa), `/experiencias/[slug]` (nieve, vinas, costa, cajon, city), `/cotizar` y `/cotizar/[servicio]`, `/admin` (mobile-first: login, lista, estado, notas y «Responder por WhatsApp»).

## Capturas

Carpeta [`docs/capturas`](docs/capturas): home, experiencia de nieve y resumen del cotizador en 390 px y 1440 px, y el panel `/admin`.

![Home en celular](docs/capturas/celular-home-primera-pantalla.png)
![Home en escritorio](docs/capturas/escritorio-home-primera-pantalla.png)

## Decisiones

- **Precios sin inventar**: `PriceRule` guarda base, recargo por parada, pasajeros extra sobre N y recargo nocturno; los valores nulos se muestran como `[precio]` / `[valor]`. El cálculo vive en `packages/shared` y lo usan el front y la API.
- **Mensaje de WhatsApp idéntico al prototipo**: hay una prueba que lo compara contra una copia literal de la función original.
- **La pestaña de WhatsApp se abre dentro del clic** y después se guarda la cotización, para que los navegadores móviles no la bloqueen.
- **Seed idempotente** que no pisa lo que el dueño ya editó; el usuario admin se crea desde variables de entorno.
- Ilustraciones, mapa e íconos se portaron tal cual (mismo SVG) y se inyectan desde código propio y estático.

## Diferencias conocidas con el prototipo

- El selector ES/EN/PT existe, pero EN y PT solo muestran un aviso de «pendiente».
- Las cifras del hero y el número de pasaje se hacen en el cliente, así que el HTML inicial trae `0000` hasta hidratar.
- El admin es nuevo (el prototipo no lo tenía) y usa las clases visuales del sitio.
- Sin `/campana/[slug]`, SEO avanzado ni medición con Pixel (ver abajo).

## Próximos pasos (fuera del alcance de esta versión)

- next-intl EN/PT completo
- Meta Pixel y Conversions API (hoy solo hay `dataLayer`), Google Tag Manager
- Campañas `/campana/[slug]` (aeropuerto)
- Playwright e2e y comparación visual automática
- Lighthouse (Performance, Accessibility y SEO ≥ 90), JSON-LD, `sitemap.xml` y `robots.txt`
- Webhook de revalidación al guardar en el admin
- CRUD admin de precios, datos del negocio, experiencias, reseñas y FAQ; exportación CSV
- Despliegue (web en Vercel; API y base en Railway o Supabase)
