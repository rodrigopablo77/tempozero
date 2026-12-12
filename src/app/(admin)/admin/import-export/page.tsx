import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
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
  if (session.role !== "admin") {
    redirect("/admin");
  }

  const query = await searchParams;
  const total = await countParticipantProfiles();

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
        lede="Carga contactos desde Excel al directorio de participantes o descarga la base actual."
      />

      {query.error ? <p className="error">{query.error}</p> : null}
      {query.ok ? (
        <p className="hint">
          Importación lista: {query.imported ?? "0"} filas procesadas
          {query.skipped && query.skipped !== "0" ? ` (${query.skipped} omitidas)` : ""}.
        </p>
      ) : null}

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
    </div>
  );
}
