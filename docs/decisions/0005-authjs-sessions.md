# ADR 0005: Auth.js y sesión en base

- Purpose: fijar autenticación.
- Status: aceptado
- Date: 2026-12-23
- References: `src/lib/auth.ts`, `src/db/schema/access.ts`

## Decisión

Auth.js con proveedor de credenciales, sesión persistida en PostgreSQL, Argon2id y TOTP opcional.

## Consecuencias

`AUTH_SECRET` es obligatorio en runtime. La membresía activa viaja en la sesión.
