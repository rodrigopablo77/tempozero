# ADR 0004: Archivos en Cloudflare R2

- Purpose: fijar almacenamiento de fotos y comprobantes.
- Status: aceptado
- Date: 2026-12-23
- References: `src/lib/r2.ts`

## Decisión

Los archivos van a R2 mediante API compatible con S3. PostgreSQL guarda solo la clave y metadatos.

## Alternativas

Guardar blobs en Postgres: peor coste y backups. Vercel Blob: más acoplamiento a Vercel.

## Consecuencias

Hacen falta `R2_*`. El código actual no usa bindings nativos de Workers; eso preserva portabilidad hacia Vercel.
