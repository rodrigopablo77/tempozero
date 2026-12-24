# Instrucciones para agentes y desarrolladores

Este archivo es la entrada canónica. Los archivos específicos de un agente deben apuntar aquí y no duplicar estas reglas.

## Qué es TempoZero

TempoZero es una plataforma para publicar eventos deportivos, inscribir participantes, cobrar, operar el día de la carrera y mostrar resultados. Hay organizaciones propias de la plataforma y organizadores externos. Cada organización aísla su sitio, eventos, inscritos y pagos.

## Lectura obligatoria antes de cambiar código

1. `.specify/memory/constitution.md`
2. `docs/README.md`
3. `docs/architecture/overview.md`
4. `docs/domain/overview.md`
5. La spec de la feature en `specs/<feature>/spec.md` y su `plan.md`

## Flujo de trabajo

1. Constitution, si cambian principios.
2. Specify.
3. Clarify, si la spec tiene huecos.
4. Plan.
5. Tasks.
6. Analyze.
7. Implement con TDD.
8. Validate con las quality gates de `docs/development/quality-gates.md`.

No implementes una feature de producto sin spec aceptada y plan. No implementes features ajenas a la tarea en curso.

En Cursor, los comandos viven en `.cursor/skills/speckit-*`.

## Dónde está cada cosa

| Tema | Documento |
| --- | --- |
| Índice | `docs/README.md` |
| Dominio y contextos | `docs/domain/` |
| Arquitectura | `docs/architecture/overview.md` |
| Vercel y Cloudflare | `docs/architecture/deployment.md` |
| Decisiones | `docs/decisions/` |
| TDD | `docs/development/tdd.md` |
| Spec Kit | `docs/development/speckit.md` |
| Specs de producto | `specs/` |

## Reglas que no se cambian sin ADR y acuerdo

- Next.js App Router + TypeScript estricto.
- Monolito modular.
- Aislamiento por organización en el servidor.
- PostgreSQL + Drizzle.
- Independencia de la lógica de negocio respecto de Vercel o Cloudflare.
- Cero comisión de plataforma sobre inscripciones, salvo spec posterior que lo cambie.

## Validación

```bash
npx tsc --noEmit
npm test
```

`npm run test:e2e` solo cuando exista `DATABASE_URL` y el entorno de Playwright.

No afirmes que una prueba, integración o despliegue funciona si no lo ejecutaste.
