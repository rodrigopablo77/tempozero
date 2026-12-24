# TempoZero

Plataforma para publicar eventos deportivos, inscribir participantes, cobrar y operar la carrera.

## Arranque

1. Copia `.env.example` a un archivo local de entorno y completa las variables. No subas secretos al repositorio.
2. `npm install`
3. `npm run db:migrate`
4. `npm run dev`

## Documentación

Empieza por [AGENTS.md](./AGENTS.md) y el [índice de documentación](./docs/README.md).

## Pruebas

```bash
npx tsc --noEmit
npm test
```
