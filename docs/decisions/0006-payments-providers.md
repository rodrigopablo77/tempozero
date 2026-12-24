# ADR 0006: Stripe y Mercado Pago

- Purpose: fijar cobro al participante.
- Status: aceptado
- Date: 2026-12-23
- References: `src/modules/payments/`

## Decisión

Checkout y webhooks detrás de un registro de proveedores. Métodos adicionales: transferencia y efectivo el día del evento. El total se calcula en servidor. No hay comisión de plataforma en el código actual.

## Consecuencias

Cada organización conecta su cuenta. Los webhooks deben verificar autenticidad antes de confirmar.
