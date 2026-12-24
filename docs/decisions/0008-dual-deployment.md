# ADR 0008: Vercel y Cloudflare como destinos

- Purpose: permitir elegir hosting sin reescribir negocio.
- Status: aceptado con trabajo pendiente
- Date: 2026-12-23
- References: `docs/architecture/deployment.md`

## Decisión

La lógica de `src/modules/` no depende de APIs de Vercel ni de Cloudflare. Este repositorio hoy construye para Node/`next build` (Vercel). Cloudflare Workers es un destino previsto que exige adaptador, validación de runtime y ADR de bindings si se abandona el SDK S3.

## Consecuencias

No se declara Cloudflare como verificado en este repo hasta que existan build, secretos de runtime y pruebas en ese destino.
