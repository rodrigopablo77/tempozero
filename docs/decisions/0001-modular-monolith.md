# ADR 0001: Monolito modular

- Purpose: fijar el estilo de despliegue y de código.
- Status: aceptado
- Date: 2026-12-23
- References: `src/modules/`, constitución

## Contexto

El producto cubre acceso, eventos, inscripción y pagos de varias organizaciones. El código ya está en un solo proyecto Next.js.

## Decisión

Mantener un monolito modular. Los contextos se separan por carpetas y esquemas, no por servicios de red.

## Alternativas

Microservicios: más operación y latencia, sin evidencia de necesidad.

## Consecuencias

Un solo pipeline. Las transacciones de cupo e inscripción pueden usar la misma base. Extraer un servicio exige un ADR nuevo.
