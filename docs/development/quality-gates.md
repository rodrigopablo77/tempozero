# Quality gates

- Purpose: definir comprobaciones medibles.
- Scope: tipos, pruebas, build y documentación.
- Status: vigente
- Owner: equipo TempoZero
- References: constitución, `package.json`

## Ejecutables hoy

| Gate | Comando | Estado |
| --- | --- | --- |
| TypeScript strict | `npx tsc --noEmit` | Disponible |
| Unitarias | `npm test` | Disponible |
| E2E | `npm run test:e2e` | Requiere app y normalmente `DATABASE_URL` |
| Build | `npm run build` | Requiere entorno de base para migrar |

## Documentados, aún no cableados

| Gate | Nota |
| --- | --- |
| ESLint | No hay config ni script en el repo |
| Formato | No hay Prettier ni script de formato |
| Integración con base | Vitest actual es sobre todo unitario |
| Seguridad | No hay job de auditoría en `.github/` |
| Consistencia spec/docs | Revisión manual o `/speckit-analyze` |

## Definition of Ready y Done

Están en la constitución, secciones homónimas.

## Pull requests

Usar `.github/PULL_REQUEST_TEMPLATE.md`: spec, pruebas y docs.
