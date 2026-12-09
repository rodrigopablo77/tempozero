import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listTeam } from "@/modules/access/invitations";
import { isPlatformAdminEmail } from "@/modules/access/rules";
import { approveSignup, listPendingSignups } from "@/modules/access/signup-approvals";
import { PageIntro } from "../listing";

export default async function AdministracionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; approved?: string }>;
}) {
  const session = await auth();
  if (!session?.organizationId || session.role !== "admin") {
    redirect("/admin");
  }
  const canApprove = isPlatformAdminEmail(session.user?.email);
  const params = await searchParams;
  const organizationId = session.organizationId;
  const [team, pendingSignups] = await Promise.all([
    listTeam(organizationId),
    canApprove ? listPendingSignups() : Promise.resolve([]),
  ]);
  const organizers = team.filter((member) => member.role === "organizer");

  async function approve(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || current.role !== "admin") redirect("/admin");
    const result = await approveSignup({
      organizationId: String(formData.get("organizationId") ?? ""),
      actorRole: "admin",
      actorEmail: current.user?.email,
    });
    if (!result.ok) {
      redirect(`/admin/administracion?error=${encodeURIComponent(result.message)}`);
    }
    redirect("/admin/administracion?approved=1");
  }

  return (
    <div className="stack">
      <PageIntro
        title="Administración"
        lede="Revisa organizadores activos y aprueba solicitudes de registro pendientes."
      />
      {params.error ? <p className="error">{params.error}</p> : null}
      {params.saved ? <p className="notice">Cambios guardados.</p> : null}
      {params.approved ? (
        <p className="notice">Organización aprobada. Se envió el correo con las credenciales de acceso.</p>
      ) : null}

      <section className="card stack">
        <h2>Aprobaciones pendientes</h2>
        <p className="lede">
          Solicitudes de signup públicas. Al aprobar se genera una contraseña segura y se envía por correo.
        </p>
        {!canApprove ? (
          <p className="hint">Solo los administradores de plataforma pueden aprobar solicitudes de registro.</p>
        ) : pendingSignups.length === 0 ? (
          <p className="empty">No hay solicitudes pendientes.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Organización</th>
                  <th scope="col">Subdominio</th>
                  <th scope="col">Organizador</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pendingSignups.map((row) => (
                  <tr key={row.organizationId}>
                    <td>{row.organizationName}</td>
                    <td>{row.subdomain}</td>
                    <td>
                      {row.ownerName}
                      <div className="hint">{row.ownerEmail}</div>
                    </td>
                    <td>{row.createdAt.toLocaleString("es-MX")}</td>
                    <td>
                      <form action={approve}>
                        <input type="hidden" name="organizationId" value={row.organizationId} />
                        <button type="submit">Aprobar y enviar acceso</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card stack">
        <h2>Organizadores activos</h2>
        {organizers.length === 0 ? (
          <p className="empty">Todavía no hay organizadores en el equipo.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Nombre</th>
                  <th scope="col">Correo</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                {organizers.map((member) => (
                  <tr key={member.membershipId}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
