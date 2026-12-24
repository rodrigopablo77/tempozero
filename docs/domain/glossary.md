# Glosario

- Purpose: fijar el lenguaje ubicuo.
- Scope: términos de producto y de código.
- Status: vigente
- Owner: equipo TempoZero
- References: `docs/domain/overview.md`

| Término | Significado |
| --- | --- |
| Organización | Tenant. Tiene subdominio, equipo, sitio y eventos. |
| Membresía | Relación usuario–organización con rol `admin` u `organizer`. |
| Evento | Carrera o encuentro publicado por una organización. |
| Competencia | Prueba dentro de un evento, con precio, cupo y modo individual o equipo. |
| Inscripción | Registro de una persona en una competencia. |
| Folio | Dorsal (`bib`) asignado a una inscripción. |
| Compra | Intento de cobro de una inscripción, con total calculado en servidor. |
| Pago | Intento ante Stripe, Mercado Pago, transferencia o efectivo. |
| Cupón | Descuento de la organización, con reglas de evento y vigencia. |
| Extra | Add-on de pago ligado al evento o competencia. |
| Patrocinador | Marca con link `?sponsor=<id>` hacia la inscripción. |
| Participante | Persona inscrita. El directorio `participant_profile` guarda datos reutilizables. |
| Organizador | Rol de panel limitado a eventos, cupones, importación y analítica. |
| Admin de plataforma | Correos autorizados a aprobar altas y operar la consola interna. |
| Carta de exoneración | PDF de consentimiento por participante. |
