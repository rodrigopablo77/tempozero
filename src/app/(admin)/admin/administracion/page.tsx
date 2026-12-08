import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  inviteMember,
  listPendingInvitations,
  listTeam,
  revokeInvitation,
} from "@/modules/access/invitations";
import { PageIntro } from "../listing";

export default async function AdministracionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const session = await auth();
  if (!session?.organizationId || (session.role !== "owner" && session.role !== "admin")) {
    redirect("/admin");
  }
  const params = await searchParams;
  const organizationId = session.organizationId;
  const [team, pending] = await Promise.all([
    listTeam(organizationId),
    listPendingInvitations(organizationId),
  ]);
  const organizers = team.filter((member) => member.role === "organizer");
  const pendingOrganizers = pending.filter((row) => row.role === "organizer");

  async function inviteOrganizer(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || (current.role !== "owner" && current.role !== "admin")) {
      redirect("/admin");
    }
    const result = await inviteMember({
      organizationId: current.organizationId,
      email: String(formData.get("email") ?? ""),
      role: "organizer",
      actorRole: current.role,
    });
    if (!result.ok) {
      redirect(`/admin/administracion?error=${encodeURIComponent(result.message)}`);
    }
    redirect("/admin/administracion?saved=1");
  }

  async function revoke(formData: FormData) {
    "use server";
    const current = await auth();
    if (!current?.organizationId || current.role !== "owner") {
      redirect("/admin/administracion?error=" + encodeURIComponent("Solo la propietaria puede revocar."));
    }
    await revokeInvitation({
      organizationId: current.organizationId,
      invitationId: String(formData.get("invitationId") ?? ""),
      actorRole: "owner",
    });
    redirect("/admin/administracion?saved=1");
  }

  return (
    <div className="stack">
      <PageIntro
        title="Administración"
        lede="Invita organizadores por correo. Solo tendrán acceso a Eventos Organizador y Cupones Organizador."
      />
      {params.error ? <p className="error">{params.error}</p> : null}
      {params.saved ? <p className="notice">Cambios guardados.</p> : null}

      <section className="card stack">
        <h2>Invitar organizador</h2>
        <form action={inviteOrganizer} className="stack">
          <label>
            Correo
            <input name="email" type="email" required autoComplete="email" placeholder="organizador@ejemplo.com" />
          </label>
          <button type="submit">Enviar invitación</button>
        </form>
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

      <section className="card stack">
        <h2>Invitaciones pendientes</h2>
        {pendingOrganizers.length === 0 ? (
          <p className="empty">No hay invitaciones de organizador pendientes.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Correo</th>
                  <th scope="col">Expira</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pendingOrganizers.map((invitation) => (
                  <tr key={invitation.id}>
                    <td>{invitation.email}</td>
                    <td>{invitation.expiresAt.toLocaleString("es-MX")}</td>
                    <td>
                      {session.role === "owner" ? (
                        <form action={revoke}>
                          <input type="hidden" name="invitationId" value={invitation.id} />
                          <button type="submit" className="ghost">
                            Revocar
                          </button>
                        </form>
                      ) : (
                        "—"
                      )}
                    </td>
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
