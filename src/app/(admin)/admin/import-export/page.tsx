import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { canManageOrgContent } from "@/modules/access/rules";
import { listOrganizationEvents } from "@/modules/events/crud";
import { importRegistrationsToEvent } from "@/modules/events/participants-import";
import {
  countParticipantProfiles,
  importParticipantProfilesFromExcel,
} from "@/modules/participants/directory";
import { PageIntro } from "../listing";

export default async function ImportExportPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; imported?: string; skipped?: string }>;
}) {
  const session = await auth();
  if (!session?.organizationId) redirect("/admin/elegir");
  if (!canManageOrgContent(session.role)) {
    redirect("/admin");
  }
  const isAdmin = session.role === "admin";

  const query = await searchParams;
  const total = isAdmin ? await countParticipantProfiles() : 0;
  const activeEvents = (await listOrganizationEvents(session.organizationId, { status: "published" })).concat(
    await listOrganizationEvents(session.organizationId, { status: "draft" }),
  );

  async function importEventExcel(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || !canManageOrgContent(current.role)) redirect("/admin");
    const eventId = String(formData.get("eventId") ?? "");
    const file = formData.get("file");
    if (!eventId) {
      redirect(`/admin/import-export?error=${encodeURIComponent("Selecciona el evento.")}`);
    }
    if (!(file instanceof File) || file.size === 0) {
      redirect(`/admin/import-export?error=${encodeURIComponent("Selecciona un archivo Excel (.xlsx).")}`);
    }
    const name = file.name.toLowerCase();
    if (!name.endsWith(".xlsx") && !name.endsWith(".xls")) {
      redirect(`/admin/import-export?error=${encodeURIComponent("El archivo debe ser .xlsx o .xls.")}`);
    }
    if (file.size > 8 * 1024 * 1024) {
      redirect(`/admin/import-export?error=${encodeURIComponent("El archivo no puede superar 8 MB.")}`);
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await importRegistrationsToEvent(eventId, current.organizationId, buffer);
    if (!result.ok) {
      redirect(`/admin/import-export?error=${encodeURIComponent(result.message)}`);
    }
    redirect(
      `/admin/import-export?ok=1&imported=${encodeURIComponent(String(result.imported))}&skipped=${encodeURIComponent(String(result.skipped))}`,
    );
  }

  async function importExcel(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || current.role !== "admin") {
      redirect("/admin");
    }

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      redirect(`/admin/import-export?error=${encodeURIComponent("Selecciona un archivo Excel (.xlsx).")}`);
    }
    const name = file.name.toLowerCase();
    if (!name.endsWith(".xlsx") && !name.endsWith(".xls")) {
      redirect(`/admin/import-export?error=${encodeURIComponent("El archivo debe ser .xlsx o .xls.")}`);
    }
    if (file.size > 8 * 1024 * 1024) {
      redirect(`/admin/import-export?error=${encodeURIComponent("El archivo no puede superar 8 MB.")}`);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await importParticipantProfilesFromExcel(buffer);
    if (!result.ok) {
      redirect(`/admin/import-export?error=${encodeURIComponent(result.message)}`);
    }
    redirect(
      `/admin/import-export?ok=1&imported=${encodeURIComponent(String(result.imported))}&skipped=${encodeURIComponent(String(result.skipped))}`,
    );
  }

  return (
    <div className="stack">
      <PageIntro
        title="Import / Export"
        lede="Carga participantes a un evento con el layout Tempozero, o administra el directorio de contactos."
      />

      {query.error ? <p className="error">{query.error}</p> : null}
      {query.ok ? (
        <p className="hint">
          Importación lista: {query.imported ?? "0"} filas procesadas
          {query.skipped && query.skipped !== "0" ? ` (${query.skipped} omitidas)` : ""}.
        </p>
      ) : null}

      <section className="card stack">
        <h2>Carga masiva a un evento</h2>
        <p className="hint">
          Usa el mismo layout de Import / Export (Name, Last Name, Gender, Distance, Email, Category, Info 1). El
          sistema ignora el Bib del archivo y asigna el folio consecutivo. Distance debe coincidir con el nombre de
          la competencia cuando el evento tiene varias.
        </p>
        <form action={importEventExcel} className="stack" encType="multipart/form-data">
          <label>
            Evento
            <select name="eventId" required defaultValue="">
              <option value="" disabled>
                Selecciona un evento
              </option>
              {activeEvents.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                  {event.status === "draft" ? " (borrador)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            Archivo Excel
            <input
              name="file"
              type="file"
              accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
              required
            />
          </label>
          <button type="submit">Cargar participantes al evento</button>
        </form>
      </section>

      {isAdmin ? (
      <>
      <section className="card stack">
        <h2>Directorio actual</h2>
        <p className="lede">
          {total} contacto{total === 1 ? "" : "s"} en la base (correo + nombre; un correo puede tener varias personas).
        </p>
        <div className="inline-actions">
          <a className="button" href="/admin/import-export/export">
            Exportar Excel
          </a>
        </div>
      </section>

      <section className="card stack">
        <h2>Importar contactos</h2>
        <p className="hint">
          Layout Tempozero A–T: Bib, Chip ID, Name, Last Name, Gender, Distance, Email, Category, Wave, Chip ID2, Team
          name, Bib (alphanumeric), Info 1 (nacimiento), Info 2 (tel. emergencia), Info 3 (contacto emergencia), Info
          4 (foto / URL Cloudflare), Info 5 (comprobante / URL Cloudflare), PLAYERAS Unisex, PLAYERAS Dama, JERSEY MTB.
          También se aceptan columnas en español (Nombre/Apellido/Correo). Si el contacto ya existe, solo se completan
          los campos vacíos.
        </p>
        <form action={importExcel} className="stack" encType="multipart/form-data">
          <label>
            Archivo Excel
            <input name="file" type="file" accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" required />
          </label>
          <button type="submit">Cargar contactos</button>
        </form>
      </section>
      </>
      ) : null}
    </div>
  );
}
