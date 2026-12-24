# ADR 0003: PostgreSQL y Drizzle

- Purpose: fijar persistencia.
- Status: aceptado
- Date: 2026-12-23
- References: `src/db/`, `drizzle/`, `.env.example`

## Contexto

Hace falta una base relacional con transacciones para cupo, inscripción y pagos. El plan original usa Neon.

## Decisión

PostgreSQL como fuente de verdad. Drizzle para esquema y consultas. Una sola base para todas las organizaciones, con `organization_id`.

## Alternativas

Otra base o un esquema por tenant: más operación, sin requisito actual.

## Coste y portabilidad

PostgreSQL es portable entre Neon, un Postgres propio u otro proveedor. El acoplamiento está en `DATABASE_URL` y en el driver `postgres`.

## Consecuencias

Las migraciones se versionan en `drizzle/`. El hosting no debe filtrarse en el esquema.
