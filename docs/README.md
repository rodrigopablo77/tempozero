# Índice de documentación

- Purpose: orientar a personas y agentes dentro del repositorio.
- Scope: documentación de producto, dominio, arquitectura y desarrollo.
- Status: vigente
- Owner: equipo TempoZero
- References: `AGENTS.md`, `.specify/memory/constitution.md`

## Cómo navegar

1. Lee `AGENTS.md`.
2. Lee la constitución.
3. Usa este índice para el tema que vas a tocar.
4. Si vas a implementar una feature, abre su carpeta en `specs/`.

## Mapa

| Ruta | Contenido |
| --- | --- |
| `docs/architecture/overview.md` | Monolito, capas y stack confirmado |
| `docs/architecture/deployment.md` | Vercel, Cloudflare y límites de runtime |
| `docs/domain/overview.md` | Producto, reglas y contextos |
| `docs/domain/glossary.md` | Lenguaje ubicuo |
| `docs/domain/context-map.md` | Mapa de contextos, agregados e invariantes |
| `docs/decisions/` | ADR |
| `docs/development/speckit.md` | Flujo Spec Kit y comandos |
| `docs/development/tdd.md` | Estrategia de pruebas |
| `docs/development/quality-gates.md` | Quality gates, DoR y DoD |
| `specs/` | Especificaciones de producto 001–008 |
| `.specify/memory/constitution.md` | Principios obligatorios |

## Hechos, propuestas y huecos

Los documentos distinguen:

- **Confirmado**: observado en código, specs o constitución.
- **Propuesto**: recomendación aún no implementada.
- **Abierto**: ambigüedad que requiere decisión de producto.
