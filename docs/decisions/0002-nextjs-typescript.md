# ADR 0002: Next.js y TypeScript estricto

- Purpose: fijar el stack de aplicación.
- Status: aceptado
- Date: 2026-12-23
- References: `package.json`, `tsconfig.json`

## Decisión

Next.js App Router, React y TypeScript con `strict: true`. Node.js compatible en desarrollo.

## Consecuencias

Las rutas y server actions viven en `src/app/`. El chequeo de tipos es `npx tsc --noEmit`.
