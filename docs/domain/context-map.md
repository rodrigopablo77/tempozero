# Mapa de contextos

- Purpose: mostrar límites, agregados e invariantes.
- Scope: modelo DDD del monolito actual.
- Status: vigente
- Owner: equipo TempoZero
- References: `src/db/schema/`, `docs/domain/overview.md`

## Mapa

```text
[Identidad y acceso] --> [Organizaciones]
[Organizaciones] --> [Sitio y descubrimiento]
[Organizaciones] --> [Eventos y competencias]
[Eventos y competencias] --> [Inscripción]
[Inscripción] --> [Pagos]
[Inscripción] --> [Notificaciones]
[Eventos y competencias] --> [Cronometraje y resultados]  (spec; código pendiente)
[Pagos] --> Stripe / Mercado Pago
[Inscripción] --> R2
[Notificaciones] --> Resend
```

Los contextos se comunican dentro del mismo proceso. No hay bus de eventos.

## Agregados principales

| Agregado | Raíz | Entidades / valores |
| --- | --- | --- |
| Organización | `organization` | membresías, invitaciones, sitio |
| Evento | `event` | competencias, formulario, extras, branding |
| Inscripción | `registration` | equipo, respuestas, folio, extras elegidos |
| Compra | `purchase` | pagos, breakdown |
| Cupón | `coupon` | reglas de descuento |

Value objects observados: correo normalizado, subdominio, dinero en centavos, estado de inscripción, estado de pago.

Eventos de dominio implícitos (aún no publicados como bus): inscripción creada, pago aprobado, inscripción confirmada, folio asignado.

## Invariantes

- Una membresía es única por usuario y organización.
- Un correo no puede tener dos inscripciones activas en la misma competencia.
- El cupo no se supera: el conteo excluye `cancelled` y el alta bloquea la competencia.
- El total de compra se calcula en servidor.
- Una inscripción de pago no pasa a `confirmed` sin pago aprobado, alta manual o efectivo.
- Un usuario de una organización no lee datos de otra.

## Autorización

- Visitante: sitio e inscripción pública.
- Participante: su pago y confirmación.
- Organizer: eventos, cupones, importación, analítica.
- Admin de organización: panel completo de su tenant.
- Admin de plataforma: aprobaciones y operación interna.

## Sistemas externos

Stripe, Mercado Pago, Resend, R2, Sanity, PostgreSQL.
