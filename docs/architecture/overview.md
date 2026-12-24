# Arquitectura de TempoZero

- Purpose: describir la estructura real del sistema.
- Scope: aplicación, módulos, persistencia e integraciones confirmadas.
- Status: vigente
- Owner: equipo TempoZero
- References: `specs/001-acceso-organizacion/plan.md`, `docs/decisions/`

## Estilo

**Confirmado:** monolito modular en Next.js 15 App Router. Un solo despliegue sirve marketing, sitio público, autenticación, panel de organización y APIs.

No hay microservicios. Los módulos viven en `src/modules/` y el esquema en `src/db/schema/`.

## Capas

| Capa | Ubicación | Responsabilidad |
| --- | --- | --- |
| UI y rutas | `src/app/` | App Router, server actions, route handlers |
| Dominio y aplicación | `src/modules/` | Reglas de acceso, eventos, pagos, sitio, participantes |
| Persistencia | `src/db/` | Cliente Drizzle y esquema PostgreSQL |
| Integraciones | `src/lib/`, `src/modules/payments/providers/` | Auth.js, R2, correo, Stripe, Mercado Pago |

La lógica de negocio no debe importar APIs exclusivas de Vercel o de Cloudflare. Los adaptadores de hosting quedan en configuración y despliegue.

## Stack confirmado

| Pieza | Hecho en el repositorio |
| --- | --- |
| App | Next.js 15, React 19, TypeScript `strict` |
| Datos | PostgreSQL, Drizzle ORM, migraciones en `drizzle/` |
| Auth | Auth.js, sesión en base, Argon2id, TOTP opcional |
| Archivos | Cloudflare R2 vía API S3 (`src/lib/r2.ts`) |
| Correo | Resend |
| Pagos | Stripe y Mercado Pago, más transferencia y efectivo el día del evento |
| CMS marketing | Sanity |
| Pruebas | Vitest y Playwright |

## Superficies HTTP

- Páginas públicas de evento e inscripción: `src/app/(public)/`
- Panel: `src/app/(admin)/admin/`
- Auth: `src/app/(auth)/`
- Marketing: `src/app/(marketing)/`
- APIs: `src/app/api/` (auth, checkout, webhooks, cargas, cotización)

## Aislamiento

Las tablas de negocio llevan `organization_id` o llegan a la organización a través de evento o competencia. El panel exige sesión y membresía. El rol `organizer` tiene un subconjunto de rutas.

## Propuesto

- Extraer UI nueva a CSS Modules cuando se apruebe la migración desde `globals.css`.
- Documentar y automatizar el adaptador OpenNext si Cloudflare Workers pasa a ser un destino de este repositorio. Hoy este repo construye con `next build` y el plan original apunta a Vercel.

## Abierto

- Cronometraje en campo con conectividad intermitente: la spec 005 lo pide; no hay módulo `timing` en `src/modules/`.
- Facturación de la plataforma al organizador: spec 008; no asumir que Stripe Billing ya opera en producción.
