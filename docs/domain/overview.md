# Dominio de TempoZero

- Purpose: describir el producto y las reglas de negocio confirmadas.
- Scope: organizaciones, eventos, inscripción, pagos y operación.
- Status: vigente
- Owner: equipo TempoZero
- References: constitución, `specs/`, `docs/domain/glossary.md`

## Producto

TempoZero permite a una organización publicar eventos con una o más competencias, recibir inscripciones, cobrar y operar participantes. También hay un sitio de marketing de la plataforma (Sanity) separado del sitio de cada organización.

Hay competencias de plataforma y de organizadores externos. Cada organización administra solo sus recursos.

## Reglas confirmadas

- Aislamiento por organización.
- Un participante puede inscribirse a distintas competencias.
- La plataforma no cobra comisión sobre inscripciones: no hay campo ni cálculo de comisión en el código de pagos.
- Inscripción (`pending_payment`, `confirmed`, `cancelled`), compra/pago (`open`/`paid`, `pending`/`approved`/…) y participación en carrera son ciclos distintos. El cronometraje aún no tiene módulo propio.
- Los cobros guardan importe, moneda, proveedor y payload para auditoría.
- Autorización en servidor.
- País `MX` y moneda `MXN` por defecto.
- Evento gratuito o competencia a precio 0 confirma la inscripción al registrarse.
- Cupo: cuentan inscripciones no canceladas; el alta usa bloqueo de fila de competencia.

## Contextos delimitados (validados contra el código)

| Contexto | Evidencia | Notas |
| --- | --- | --- |
| Identidad y acceso | `src/modules/access`, `src/db/schema/access.ts` | Usuarios, sesiones, invitaciones, 2FA |
| Organizaciones | `organization`, `membership`, sitio | Una organización, un subdominio |
| Eventos y competencias | `src/modules/events`, `src/db/schema/events.ts` | Evento, competencia, formulario, extras, cupones |
| Inscripción | `register.ts`, `teams.ts` | Individual y equipos |
| Pagos | `src/modules/payments` | Cuentas conectadas, checkout, webhooks |
| Descubrimiento y sitio | `src/modules/site`, marketing | Sitio de org y marketing de plataforma |
| Notificaciones | `confirmation-email.ts`, Resend | Confirmación; campañas en spec 007 |
| Cronometraje y resultados | spec 005 | **Abierto:** no hay módulo de tiempos en código |

Participantes (`participant_profile`) es un directorio de apoyo, no un contexto de cobro.

## Ambigüedades abiertas

- Alcance real del portal del participante frente a la consulta por folio.
- Si el cronometraje offline es P1 operativo o sigue en ola 2.
- Si Cloudflare Workers es destino de este mismo repositorio.
