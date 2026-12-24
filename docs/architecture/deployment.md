# Despliegue: Vercel y Cloudflare

- Purpose: documentar destinos de hosting y límites de runtime.
- Scope: compatibilidad, configuración y lo que no debe acoplarse al negocio.
- Status: vigente
- Owner: equipo TempoZero
- References: ADR 0008, `.env.example`, `next.config.ts`, `package.json`

## Destinos

La arquitectura debe permitir elegir **Vercel** o **Cloudflare Workers** sin reescribir reglas de negocio. No es obligatorio desplegar ambos a la vez.

## Confirmado en este repositorio

- `package.json` construye con `tsx scripts/migrate.ts && next build`.
- El plan de 001 fija Vercel como destino original.
- `.env.example` documenta variables para Vercel, Neon, Resend, R2, Mercado Pago y Stripe.
- `next.config.ts` lee `VERCEL_GIT_COMMIT_SHA` si existe y usa git como respaldo.
- R2 se usa como almacenamiento de objetos; eso no implica que la app ya corra en Workers.

## Vercel

- Runtime Node.js del proyecto Next.js.
- Variables en el panel del proyecto.
- Adecuado para Auth.js, `postgres`, Argon2 nativo y el SDK de AWS usado con R2.

## Cloudflare Workers

**Propuesto / parcial:** un adaptador tipo OpenNext puede publicar Next.js en Workers. Este repositorio todavía no incluye `wrangler` ni `@opennextjs/cloudflare`.

Límites a respetar si se adopta Workers:

- Evitar APIs de Node no soportadas por el runtime elegido.
- El plan Free de Workers tiene CPU muy baja; el trabajo pesado debe medirse.
- Secretos de runtime (`AUTH_SECRET`, `DATABASE_URL`, claves de pago) van en el Worker, no solo en el build.
- R2 en Workers puede usar binding nativo; hoy el código usa el SDK S3 con claves de entorno. Un ADR debe decidir si se mantiene el SDK para portabilidad.
- `@node-rs/argon2` y `postgres` hay que validarlos en el runtime concreto antes de declarar el destino como soportado.

## Independencia del negocio

- Totales, estados de inscripción y permisos se calculan en `src/modules/`.
- Checkout y webhooks hablan con Stripe o Mercado Pago mediante proveedores intercambiables.
- El hosting solo aporta HTTP, variables y, si aplica, bindings.

## Variables

Usar siempre variables de entorno. Nunca hardcodear secretos. Ver `.env.example`.

## Abierto

- ¿Este repositorio debe adoptar OpenNext de forma oficial, o Cloudflare vive en un fork?
- ¿PostgreSQL en Workers usará Neon serverless, Hyperdrive u otro proxy?
