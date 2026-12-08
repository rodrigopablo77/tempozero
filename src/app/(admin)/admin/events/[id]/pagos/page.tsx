import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOwnedEvent } from "@/modules/events/crud";
import {
  competitionIdsFromFormData,
  deleteFormField,
  listFormFields,
  saveFormField,
} from "@/modules/events/form";
import { listCompetitions } from "@/modules/events/competitions";
import type { FormFieldType } from "@/modules/events/types";
import { getDb } from "@/db/client";
import { events } from "@/db/schema/events";
import { eq } from "drizzle-orm";
import { CompetitionScopeField } from "../../competition-scope-field";
import { EventNav } from "../../event-nav";
import { FormFieldsTable } from "../../form-fields-table";
import { PaymentHtmlForm } from "../../payment-html-form";

export default async function EventPaymentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const session = await auth();
  if (!session?.organizationId) redirect("/admin/elegir");
  const { id } = await params;
  const query = await searchParams;
  const event = await getOwnedEvent(id, session.organizationId);
  if (!event) redirect("/admin/events");
  const fields = (await listFormFields(id)).filter((field) => field.section === "payment");
  const competitions = await listCompetitions(id);
  const competitionOptions = competitions.map((c) => ({ id: c.id, name: c.name }));
  const canEdit = session.role === "owner" || session.role === "admin";

  async function saveHtml(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || (current.role !== "owner" && current.role !== "admin")) {
      redirect("/admin");
    }
    const owned = await getOwnedEvent(id, current.organizationId);
    if (!owned) redirect("/admin/events");
    const paymentHtml = String(formData.get("paymentHtml") ?? "").trim() || null;
    const db = getDb();
    await db.update(events).set({ paymentHtml }).where(eq(events.id, id));
    redirect(`/admin/events/${id}/pagos?saved=1`);
  }

  async function save(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || (current.role !== "owner" && current.role !== "admin")) {
      redirect("/admin");
    }
    const options = String(formData.get("options") ?? "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const existing = await listFormFields(id);
    const result = await saveFormField(id, current.organizationId, {
      label: String(formData.get("label") ?? ""),
      fieldType: String(formData.get("fieldType") ?? "text") as FormFieldType,
      required: formData.get("required") === "on",
      uniqueInEvent: formData.get("uniqueInEvent") === "on",
      options,
      competitionIds: competitionIdsFromFormData(formData),
      section: "payment",
      sortOrder: Number(formData.get("sortOrder") ?? existing.length),
    });
    if (!result.ok) redirect(`/admin/events/${id}/pagos?error=${encodeURIComponent(result.message)}`);
    redirect(`/admin/events/${id}/pagos?saved=1`);
  }

  async function update(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || (current.role !== "owner" && current.role !== "admin")) {
      redirect("/admin");
    }
    const fieldId = String(formData.get("fieldId") ?? "");
    const options = String(formData.get("options") ?? "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const result = await saveFormField(
      id,
      current.organizationId,
      {
        label: String(formData.get("label") ?? ""),
        fieldType: String(formData.get("fieldType") ?? "text") as FormFieldType,
        required: formData.get("required") === "on",
        uniqueInEvent: formData.get("uniqueInEvent") === "on",
        options,
        competitionIds: competitionIdsFromFormData(formData),
        section: "payment",
        sortOrder: Number(formData.get("sortOrder") ?? 0),
      },
      fieldId,
    );
    if (!result.ok) redirect(`/admin/events/${id}/pagos?error=${encodeURIComponent(result.message)}`);
    redirect(`/admin/events/${id}/pagos?saved=1`);
  }

  async function remove(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || (current.role !== "owner" && current.role !== "admin")) {
      redirect("/admin");
    }
    const fieldId = String(formData.get("fieldId") ?? "");
    await deleteFormField(id, current.organizationId, fieldId);
    redirect(`/admin/events/${id}/pagos?saved=1`);
  }

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <p className="hint">
            <Link href={`/admin/events/${id}`}>{event.name}</Link>
          </p>
          <h1>Pagos</h1>
          <p className="lede">
            Instrucciones de pago y campos (por ejemplo comprobante) que se muestran en la inscripción.
          </p>
        </div>
      </header>
      <EventNav eventId={id} current="/pagos" />
      {query.error ? <p className="error">{query.error}</p> : null}
      {query.saved ? <p className="notice">Cambios guardados.</p> : null}

      {canEdit ? (
        <section className="card">
          <PaymentHtmlForm action={saveHtml} defaultValue={event.paymentHtml ?? ""} />
        </section>
      ) : event.paymentHtml ? (
        <section className="card" dangerouslySetInnerHTML={{ __html: event.paymentHtml }} />
      ) : (
        <p className="empty">Sin texto de pagos.</p>
      )}

      <section className="card">
        <FormFieldsTable
          fields={fields.map((field) => ({
            id: field.id,
            label: field.label,
            fieldType: field.fieldType,
            required: field.required,
            uniqueInEvent: field.uniqueInEvent,
            options: field.options,
            competitionIds: field.competitionIds,
            section: field.section,
            sortOrder: field.sortOrder,
          }))}
          competitions={competitionOptions}
          canEdit={canEdit}
          removeAction={remove}
          updateAction={update}
        />
      </section>

      {canEdit ? (
        <section className="card">
          <h2>Agregar campo de pago</h2>
          <form action={save} className="stack">
            <label>
              Etiqueta
              <input name="label" required />
            </label>
            <label>
              Tipo
              <select name="fieldType" defaultValue="file">
                <option value="text">Texto</option>
                <option value="number">Número</option>
                <option value="select">Lista</option>
                <option value="radio">Opción única</option>
                <option value="textarea">Texto largo</option>
                <option value="file">Archivo</option>
                <option value="heading">Separador</option>
              </select>
            </label>
            <label>
              Opciones (separadas por coma)
              <input name="options" placeholder="S, M, L" />
            </label>
            <label className="switch-row">
              <input name="required" type="checkbox" />
              Obligatorio
            </label>
            <CompetitionScopeField competitions={competitionOptions} />
            <p className="hint">
              Tipo Archivo: en la inscripción se podrá adjuntar PDF, JPG, PNG o WebP (máximo 5 MB).
            </p>
            <button type="submit">Guardar campo</button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
