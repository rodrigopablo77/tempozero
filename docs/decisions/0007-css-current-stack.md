# ADR 0007: CSS actual y destino CSS Modules

- Purpose: reconciliar el stack pedido con el código existente.
- Status: aceptado con deuda
- Date: 2026-12-23
- References: `src/app/globals.css`, `src/marketing/marketing.css`, `package.json`

## Contexto

La issue de fundamento pide CSS Modules, tokens reutilizables y evitar Tailwind o CSS-in-JS salvo ADR. El repo usa `globals.css` con tokens en `:root`, Tailwind 4 solo en marketing, y declara `styled-components` sin usos en `src/`.

## Decisión

No reescribir la UI en esta tarea de fundamento. Se documenta el estado actual. UI nueva de producto debe preferir tokens existentes. Una migración a CSS Modules requiere otro ADR y no se mezcla con features de negocio.

Tailwind queda acotado al marketing. No se añade CSS-in-JS nuevo.

## Consecuencias

Hay deuda visual consciente. Quitar `styled-components` de `package.json` puede hacerse en un cambio de higiene aparte.
