# Estrategia TDD

- Purpose: fijar cómo se prueba el código.
- Scope: dominio, aplicación, contratos, aislamiento, pagos y e2e.
- Status: vigente
- Owner: equipo TempoZero
- References: `tests/`, `vitest.config.ts`, `playwright.config.ts`

## Ciclo

1. Escribir una prueba que falle.
2. Implementar lo mínimo.
3. Ver la prueba en verde.
4. Refactorizar con la suite intacta.

## Herramientas confirmadas

- Vitest 3 para `tests/unit/**/*.test.ts`
- Playwright para `tests/e2e`
- TypeScript `strict`

No se añadieron dependencias nuevas de prueba en esta tarea.

## Qué cubrir

| Área | Enfoque actual | Hueco |
| --- | --- | --- |
| Dominio | Vitest sobre funciones puras (cupo, roles, cupones) | Ampliar a invariantes de inscripción |
| Aplicación | Pocas pruebas con I/O real | Integración con base cuando haya entorno |
| Contratos API | Parcial | Webhooks y checkout |
| Auth y aislamiento | `tests/unit/access/isolation.test.ts` | Pruebas con dos organizaciones en base |
| Pagos | Stripe y registro de proveedores | Concurrencia de cupo en integración |
| E2E | `tests/e2e/access/quickstart.spec.ts` | Recorrido de inscripción y pago |
| Runtime | No hay matriz Vercel/Cloudflare | Añadir cuando Cloudflare viva en este repo |

Cada spec de feature debe traer criterios de aceptación comprobables.
