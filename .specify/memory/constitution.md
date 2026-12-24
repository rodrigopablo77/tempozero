# Constitución de TempoZero

## Core Principles

### I. Especificar el valor, no la implementación

Cada capacidad se describe por lo que la persona puede lograr y cómo se comprueba. Los documentos de especificación no fijan lenguajes, frameworks, bases de datos ni contratos internos. Esas decisiones pertenecen al plan técnico de cada feature y a los ADR en `docs/decisions/`.

### II. Historias independientes y priorizadas

Toda historia debe poder demostrarse sola. La prioridad P1 es el mínimo que entrega valor a un organizador y a un participante. P2 completa la operación diaria. P3 acerca la paridad con la plataforma de referencia (planes comerciales, analítica avanzada, facturación de la plataforma y herramientas internas). No se implementa una historia P3 antes de que las P1 de las que depende estén aceptadas.

### III. Aislamiento por organización

Cada organizador es una organización con su propio sitio público, eventos, participantes, pagos y equipo. Un miembro de una organización no ve datos de otra. El participante solo ve sus propias inscripciones. El aislamiento y la autorización se aplican en el servidor.

### IV. El pago confirma la inscripción

Una inscripción no queda confirmada hasta que el pago correspondiente está aprobado, salvo que el organizador registre una excepción explícita (alta manual o confirmación en efectivo). Folio, confirmación descargable y entrega de kit dependen de ese estado. Inscripción, pago y participación en la competencia tienen ciclos de vida separados.

### V. Privacidad y mínimo privilegio

Los datos del participante (identidad, contacto, emergencia, comprobantes de pago y fotos asociadas a un folio) se usan solo para operar el evento. Los permisos se otorgan por rol de organización y, en el caso del staff, por evento. Solo el propietario administra al equipo.

### VI. Paridad por capacidades, no por marca

Estas especificaciones recogen capacidades observadas en un sitio público de cronometraje y gestión de eventos (septiembre 2026). No se copia nombre comercial, identidad visual, textos, imágenes ni precios de ese sitio. El producto nuevo debe poder operarse con su propia marca por organización.

### VII. Idioma y mercado por defecto

La experiencia por defecto es español de México y montos en pesos mexicanos. La organización puede mostrar su nombre, logo, colores y datos de contacto. Otros países o monedas quedan fuera hasta una especificación posterior.

### VIII. Spec primero, luego TDD

Ninguna feature de producto empieza sin spec aceptada y plan de implementación. El ciclo de código es Red-Green-Refactor: prueba que falla, mínimo para pasarla, refactor sin romper la suite.

### IX. Monolito modular e independiente del hosting

TempoZero es un monolito modular en Next.js. La lógica de negocio no depende de Vercel ni de Cloudflare. El despliegue se elige por configuración. Un ADR nuevo es obligatorio para microservicios, Tailwind adicional, CSS-in-JS o un cambio de persistencia.

### X. Documentación como fuente de verdad

Un agente o una persona debe poder entender el producto leyendo el repositorio. `AGENTS.md` es la entrada canónica. Si cambia una decisión de arquitectura, se actualizan el ADR, el índice y los documentos afectados en el mismo cambio.

## Alcance por olas

| Ola | Specs | Resultado demostrable |
| --- | --- | --- |
| 1 | 001, 002, 003 y el pago de 004 | Un organizador publica un evento y una persona se inscribe y paga |
| 2 | resto de 004, 005 y 006 | El organizador opera inscritos, resultados y el participante consulta su folio |
| 3 | 007 y 008 | Comunicación, analítica y cobro de la plataforma al organizador |

El stack vigente está en `docs/architecture/overview.md` y en los ADR. Las historias no lo repiten.

| Directorio | Capacidad |
| --- | --- |
| `specs/001-acceso-organizacion` | Acceso, organización y permisos del equipo |
| `specs/002-sitio-publico` | Sitio público del organizador |
| `specs/003-eventos-inscripcion` | Eventos, competencias e inscripción |
| `specs/004-pagos-cupones` | Cobro al participante y cupones |
| `specs/005-operacion-carrera` | Inscritos, cronometraje, resultados y fotos |
| `specs/006-portal-participante` | Portal del participante |
| `specs/007-comunicaciones-analitica` | Correos, medición y etiquetas de conversión |
| `specs/008-facturacion-plataforma` | Facturación al organizador y operación interna |

## Calidad de la especificación

- Cada requisito funcional es comprobable con un escenario de aceptación.
- Los criterios de éxito se miden desde la persona o el negocio, sin detalles de implementación.
- Como máximo tres marcadores de aclaración por spec. Si hay un default razonable, se documenta en Assumptions.
- Una spec no se planifica mientras su checklist `checklists/requirements.md` tenga ítems sin cumplir.

## Principios de arquitectura y código

- Aplicación: Next.js App Router, React, TypeScript en modo estricto.
- Persistencia: PostgreSQL con Drizzle. Archivos en almacenamiento de objetos compatible con S3 (hoy Cloudflare R2).
- Estilos actuales: hoja global y tokens CSS en `:root`; Tailwind solo en el sitio de marketing. CSS Modules es el destino para UI nueva cuando un ADR de migración lo autorice.
- Secretos solo en variables de entorno. Nunca en el repositorio.
- Consultas de negocio filtran por organización en el servidor.

## Seguridad

- Autenticación con sesión en base de datos. Contraseñas con Argon2id. TOTP opcional.
- Webhooks de pago verifican firma o secreto antes de confirmar una inscripción.
- Totales de cobro se calculan en el servidor.
- Datos personales se usan solo para operar el evento.

## Pruebas

- Vitest para reglas de dominio y aplicación.
- Playwright para recorridos de extremo a extremo cuando hay `DATABASE_URL`.
- Toda feature incluye criterios de aceptación comprobables.
- No se declara una prueba, integración o despliegue como exitoso sin haberlo ejecutado.

## Comportamiento de agentes

- Leer `AGENTS.md`, esta constitución y la spec de la feature antes de modificar código.
- No inventar infraestructura ni reglas de negocio.
- Distinguir hechos confirmados de decisiones propuestas y de ambigüedades abiertas.
- No implementar features de producto ajenas a la spec en curso.

## Definition of Ready

Una feature está lista para implementarse cuando:

1. Existe `specs/<feature>/spec.md` con historias priorizadas y criterios de aceptación.
2. El checklist de requisitos está completo o las excepciones están documentadas.
3. Existe `plan.md` alineado con esta constitución y con los ADR vigentes.
4. Existe `tasks.md` con tareas ordenadas y pruebas asociadas.
5. Las ambigüedades bloqueantes están resueltas o registradas.

## Definition of Done

Una feature está terminada cuando:

1. El código cumple los criterios de aceptación de la spec.
2. Hay pruebas nuevas o actualizadas y `npm test` pasa.
3. `npx tsc --noEmit` pasa.
4. La documentación, ADR o spec afectados están actualizados.
5. El PR describe el cambio, la evidencia de pruebas y las referencias a la spec.

## Governance

Esta constitución prevalece sobre una spec en conflicto. Cambiar un principio exige actualizar esta versión, la fecha de enmienda y las specs afectadas antes de planificar trabajo nuevo.

El flujo de cada feature es: constitución si hace falta, especificar, revisar el checklist, aclarar, planificar, desglosar tareas, analizar consistencia, implementar y validar. No se escribe código de producto para una feature sin spec aceptada.

**Version**: 1.1.0 | **Ratified**: 2026-09-28 | **Last Amended**: 2026-12-23
