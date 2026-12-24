# Spec Kit en TempoZero

- Purpose: explicar el flujo Spec-Driven y los comandos.
- Scope: constitución, specs y skills de Cursor.
- Status: vigente
- Owner: equipo TempoZero
- References: `.specify/`, `.cursor/skills/speckit-*`

## Versión

Spec Kit del proyecto: **1.5.1**. Integración: `cursor-agent`. Scripts por defecto: bash (`sh`). En Windows también están los scripts de PowerShell en `.specify/scripts/powershell/`.

La CLI `specify` no es necesaria para usar las skills en Cursor. Para regenerar archivos gestionados:

```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.5.1
specify integration upgrade cursor-agent
```

## Flujo

1. `/speckit-constitution`
2. `/speckit-specify`
3. `/speckit-clarify`
4. `/speckit-plan`
5. `/speckit-tasks`
6. `/speckit-analyze`
7. `/speckit-implement`
8. Validar con quality gates

`/speckit-checklist` genera listas de revisión. `/speckit-taskstoissues` convierte tareas en issues de GitHub. `/speckit-converge` añade trabajo restante a `tasks.md`.

## Artefactos

- Constitución: `.specify/memory/constitution.md`
- Plantillas: `.specify/templates/`
- Features: `specs/<nnn-nombre>/`

No empieces implementación de producto sin spec y plan aceptados.
