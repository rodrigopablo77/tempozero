import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { memberships, organizations, users } from "@/db/schema/access";
import { appUrl, sendHtmlEmail } from "@/lib/email";
import type { OrgRole } from "@/modules/access/rules";

export type PendingSignup = {
  organizationId: string;
  organizationName: string;
  subdomain: string;
  createdAt: Date;
  ownerEmail: string;
  ownerName: string;
  membershipId: string;
};

export async function listPendingSignups(): Promise<PendingSignup[]> {
  const db = getDb();
  const rows = await db
    .select({
      organizationId: organizations.id,
      organizationName: organizations.name,
      subdomain: organizations.subdomain,
      createdAt: organizations.createdAt,
      ownerEmail: users.email,
      ownerName: users.name,
      membershipId: memberships.id,
    })
    .from(organizations)
    .innerJoin(
      memberships,
      and(eq(memberships.organizationId, organizations.id), eq(memberships.role, "owner")),
    )
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(organizations.status, "pending"));

  return rows;
}

export async function approveSignup(input: {
  organizationId: string;
  actorRole: OrgRole;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  if (input.actorRole !== "owner") {
    return { ok: false, message: "Solo la propietaria puede aprobar solicitudes." };
  }
  const db = getDb();
  const [organization] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, input.organizationId))
    .limit(1);
  if (!organization || organization.status !== "pending") {
    return { ok: false, message: "No hay una solicitud pendiente para esa organización." };
  }

  const [owner] = await db
    .select({
      membershipId: memberships.id,
      email: users.email,
      name: users.name,
    })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(and(eq(memberships.organizationId, organization.id), eq(memberships.role, "owner")))
    .limit(1);
  if (!owner) {
    return { ok: false, message: "No se encontró la propietaria de la solicitud." };
  }

  await db
    .update(organizations)
    .set({ status: "active" })
    .where(eq(organizations.id, organization.id));
  await db
    .update(memberships)
    .set({ status: "active" })
    .where(eq(memberships.id, owner.membershipId));

  await sendHtmlEmail({
    to: owner.email,
    subject: "Tu organización fue aprobada",
    text: [
      `Hola ${owner.name}.`,
      "",
      `La organización "${organization.name}" ya está activa.`,
      "Entra con tu correo y contraseña:",
      appUrl("/login"),
    ].join("\n"),
  });

  return { ok: true };
}
