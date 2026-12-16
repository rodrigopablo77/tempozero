import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LegalIntroLinks } from "@/components/legal-links";
import { listAddOns, visibleAddOnsForCompetition } from "@/modules/events/add-ons";
import { listCompetitionsWithAvailability } from "@/modules/events/competitions";
import { getPublicEvent, registrationIsOpen } from "@/modules/events/crud";
import { brandingCssVars, resolveEventBranding } from "@/modules/events/branding";
import { fieldsForCompetition, listFormFields } from "@/modules/events/form";
import {
  APPAREL_ANSWER_KEY,
  apparelSelectionsFromFormData,
  catalogItem,
  formatApparelLabel,
  parseIncludedItems,
  validateApparelSelections,
} from "@/modules/events/included-items";
import { GUARDIAN_ANSWER_KEY } from "@/modules/events/minor";
import { registerParticipant } from "@/modules/events/register";
import type { ParticipantGender } from "@/modules/events/types";
import { RegistrationForm } from "../../registration-form";

export default async function InscripcionPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{
    competitionId?: string;
    error?: string;
    ok?: string;
    status?: string;
    bib?: string;
    registrationId?: string;
  }>;
}) {
  const { eventId } = await params;
  const query = await searchParams;
  const event = await getPublicEvent(eventId);
  if (!event) notFound();
  if (!registrationIsOpen(event)) {
    return (
      <div className="stack auth-card">
        <h1>Inscripción cerrada</h1>
        <p className="lede">Puedes ver la ficha del evento, pero ya no se aceptan registros.</p>
        <Link href={`/eventos/${eventId}`}>Volver al evento</Link>
      </div>
    );
  }

  const allComps = await listCompetitionsWithAvailability(eventId);
  const individualComps = allComps.filter((c) => c.mode === "individual");
  const teamComps = allComps.filter((c) => c.mode === "team");
  const selectedId = query.competitionId ?? individualComps[0]?.id ?? teamComps[0]?.id ?? "";
  const selectedAll = allComps.find((c) => c.id === selectedId) ?? null;
  if (selectedAll?.mode === "team") {
    redirect(`/eventos/${eventId}/inscripcion/team?competitionId=${encodeURIComponent(selectedAll.id)}`);
  }
  const selected = individualComps.find((c) => c.id === selectedId) ?? null;
  const scopedFields = selected
    ? fieldsForCompetition(await listFormFields(eventId), selected.id)
    : [];
  const fields = scopedFields.filter((field) => field.section !== "payment");
  const paymentFields = scopedFields.filter((field) => field.section === "payment");
  const addOns = selected
    ? visibleAddOnsForCompetition(await listAddOns(eventId), selected.id)
    : [];
  const compsForForm = allComps.map((competition) => ({
    id: competition.id,
    name: competition.name,
    priceCents: competition.priceCents,
    full: competition.full,
    mode: competition.mode as "individual" | "team",
  }));
  const apparelItems = parseIncludedItems(selected?.includedItems).apparel.flatMap((item) => {
    const catalog = catalogItem(item.code);
    if (!catalog || item.sizes.length === 0) return [];
    return [
      {
        code: item.code,
        label: formatApparelLabel(catalog),
        sizes: item.sizes,
      },
    ];
  });

  async function submit(formData: FormData) {
    "use server";
    const competitionId = String(formData.get("competitionId") ?? "");
    const answers: Record<string, unknown> = {};
    for (const [key, value] of formData.entries()) {
      if (key.startsWith("field_")) answers[key.slice(6)] = String(value);
    }
    const guardianName = String(formData.get("guardianName") ?? "").trim();
    if (guardianName) answers[GUARDIAN_ANSWER_KEY] = guardianName;

    const currentComps = await listCompetitionsWithAvailability(eventId);
    const competition = currentComps.find((row) => row.id === competitionId);
    if (!competition) {
      redirect(`/eventos/${eventId}/inscripcion?error=${encodeURIComponent("No se encontró la competencia.")}`);
    }
    const included = parseIncludedItems(competition.includedItems);
    const apparelCheck = validateApparelSelections(
      included,
      apparelSelectionsFromFormData(formData, included),
    );
    if (!apparelCheck.ok) {
      redirect(
        `/eventos/${eventId}/inscripcion?competitionId=${encodeURIComponent(competitionId)}&error=${encodeURIComponent(apparelCheck.message)}`,
      );
    }
    if (Object.keys(apparelCheck.apparel).length > 0) {
      answers[APPAREL_ANSWER_KEY] = apparelCheck.apparel;
    }

    const currentAddOns = visibleAddOnsForCompetition(await listAddOns(eventId), competitionId);
    const selections = currentAddOns.flatMap((addOn) => {
      const chosen = formData.get(`addon_${addOn.id}`);
      if (!chosen || chosen === "") return [];
      const option = addOn.options.length > 0 ? String(chosen) : undefined;
      return [{ addOnId: addOn.id, option: option === "on" ? undefined : option }];
    });

    const published = await getPublicEvent(eventId);
    const result = await registerParticipant({
      eventId,
      competitionId,
      acceptedTerms: formData.get("acceptedTerms") === "on",
      acceptedWaiver: formData.get("acceptedWaiver") === "on",
      addOnSelections: selections,
      participant: {
        email: String(formData.get("email") ?? ""),
        firstName: String(formData.get("firstName") ?? ""),
        lastName: String(formData.get("lastName") ?? ""),
        birthDate: String(formData.get("birthDate") ?? ""),
        gender: String(formData.get("gender") ?? "") as ParticipantGender,
        documentType: "other",
        documentNumber: "",
        answers,
        photoKey: String(formData.get("photoKey") ?? "").trim() || null,
      },
    });

    if (!result.ok) {
      redirect(
        `/eventos/${eventId}/inscripcion?competitionId=${encodeURIComponent(competitionId)}&error=${encodeURIComponent(result.message)}`,
      );
    }
    const bib =
      result.bib && published?.showBibOnConfirmation ? `&bib=${encodeURIComponent(result.bib)}` : "";
    if (result.status === "pending_payment") {
      redirect(
        `/eventos/${eventId}/pago?registrationId=${encodeURIComponent(result.registrationId)}`,
      );
    }
    redirect(
      `/eventos/${eventId}/inscripcion?ok=1&status=${encodeURIComponent(result.status)}&registrationId=${encodeURIComponent(result.registrationId)}${bib}`,
    );
  }

  if (query.ok) {
    return (
      <div className="stack register-page">
        <h1>🎉 Inscripción recibida</h1>
        <p className="lede">
          {query.status === "confirmed"
            ? "✅ Tu inscripción quedó confirmada."
            : "💳 Tu inscripción quedó pendiente de pago."}
        </p>
        {query.bib ? <p>🏷️ Folio: {query.bib}</p> : null}
        {query.status === "pending_payment" && query.registrationId ? (
          <Link className="button" href={`/eventos/${eventId}/pago?registrationId=${encodeURIComponent(query.registrationId)}`}>
            💳 Ir a pagar
          </Link>
        ) : null}
        {query.registrationId ? (
          <a className="button" href={`/eventos/${eventId}/carta?registrationId=${encodeURIComponent(query.registrationId)}`}>
            📄 Descargar carta de exoneración (PDF)
          </a>
        ) : null}
        <Link href={`/eventos/${eventId}`}>Volver al evento</Link>
      </div>
    );
  }

  const branding = resolveEventBranding(event.branding);

  return (
    <div
      className={`stack register-page event-theme-${branding.theme}`}
      style={brandingCssVars(branding)}
    >
      <header>
        <p className="hint">
          <Link href={`/eventos/${eventId}`}>{event.name}</Link>
        </p>
        <h1>✍️ Inscripción</h1>
        <p className="lede">Completa tus datos, elige competencia y acepta términos y renuncia.</p>
        <LegalIntroLinks />
      </header>
      {query.error ? <p className="error">{query.error}</p> : null}
      {event.noticeHtml ? (
        <section className="card" dangerouslySetInnerHTML={{ __html: event.noticeHtml }} />
      ) : null}

      {allComps.length === 0 ? (
        <p className="empty">No hay competencias abiertas para este evento.</p>
      ) : individualComps.length === 0 ? (
        <div className="stack">
          <p className="lede">Este evento solo tiene competencias por equipo.</p>
          <ul className="feature-list">
            {teamComps.map((competition) => (
              <li key={competition.id}>
                <span>
                  {competition.name}
                  <span className="detail">
                    ${(competition.priceCents / 100).toFixed(2)} MXN
                    {competition.full ? " · Sin cupo" : ""}
                  </span>
                </span>
                {competition.full ? (
                  <span className="badge">Llena</span>
                ) : (
                  <Link href={`/eventos/${eventId}/inscripcion/team?competitionId=${competition.id}`}>
                    Inscribir equipo
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <RegistrationForm
          eventId={eventId}
          eventDateIso={event.eventDate.toISOString()}
          selectedCompetitionId={selectedId}
          competitions={compsForForm}
          fields={fields.map((field) => ({
            id: field.id,
            label: field.label,
            fieldType: field.fieldType,
            required: field.required,
            options: field.options,
            section: field.section,
          }))}
          paymentFields={paymentFields.map((field) => ({
            id: field.id,
            label: field.label,
            fieldType: field.fieldType,
            required: field.required,
            options: field.options,
            section: field.section,
          }))}
          paymentHtml={event.paymentHtml}
          addOns={addOns.map((addOn) => ({
            id: addOn.id,
            name: addOn.name,
            priceCents: addOn.priceCents,
            required: addOn.required,
            options: addOn.options,
          }))}
          apparelItems={apparelItems}
          action={submit}
        />
      )}
      {teamComps.length > 0 && individualComps.length > 0 ? (
        <p className="hint">
          También puedes ir directo a{" "}
          <Link href={`/eventos/${eventId}/inscripcion/team`}>inscripción por equipo</Link>.
        </p>
      ) : null}
    </div>
  );
}
