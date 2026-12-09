import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { memberships, organizations, users } from "@/db/schema/access";
import { appUrl, sendHtmlEmail } from "@/lib/email";
import { hashPassword } from "@/modules/access/login";
import { generateSecurePassword } from "@/modules/access/password-generator";
import { isPlatformAdminEmail, type OrgRole } from "@/modules/access/rules";

export type PendingSignup = {
  organizationId: string;
  organizationName: string;
  subdomain: string;
  createdAt: Date;
  ownerEmail: string;
  ownerName: string;
  membershipId: string;
};

/** Membresía del solicitante en orgs pendientes (incluye roles legacy tras homologación). */
export function isSignupApplicantRole(role: string): boolean {
  return role === "organizer" || role === "admin" || role === "owner";
}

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
      role: memberships.role,
    })
    .from(organizations)
    .innerJoin(memberships, eq(memberships.organizationId, organizations.id))
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(organizations.status, "pending"));

  const seen = new Set<string>();
  const pending: PendingSignup[] = [];
  for (const row of rows) {
    if (!isSignupApplicantRole(row.role)) continue;
    if (seen.has(row.organizationId)) continue;
    seen.add(row.organizationId);
    pending.push({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      subdomain: row.subdomain,
      createdAt: row.createdAt,
      ownerEmail: row.ownerEmail,
      ownerName: row.ownerName,
      membershipId: row.membershipId,
    });
  }
  return pending;
}

export async function approveSignup(input: {
  organizationId: string;
  actorRole: OrgRole;
  actorEmail: string | null | undefined;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  if (input.actorRole !== "admin" || !isPlatformAdminEmail(input.actorEmail)) {
    return { ok: false, message: "Solo un administrador de plataforma puede aprobar solicitudes." };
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

  const applicants = await db
    .select({
      membershipId: memberships.id,
      userId: users.id,
      email: users.email,
      name: users.name,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.organizationId, organization.id));

  const organizer = applicants.find((row) => isSignupApplicantRole(row.role));
  if (!organizer) {
    return { ok: false, message: "No se encontró el organizador de la solicitud." };
  }

  const password = generateSecurePassword();
  const passwordHash = await hashPassword(password);

  await db
    .update(organizations)
    .set({ status: "active" })
    .where(eq(organizations.id, organization.id));
  await db
    .update(memberships)
    .set({ status: "active", role: "organizer" })
    .where(eq(memberships.id, organizer.membershipId));
  await db.update(users).set({ passwordHash }).where(eq(users.id, organizer.userId));

  const loginUrl = appUrl("/login");
  await sendHtmlEmail({
    to: organizer.email,
    subject: "Tu organización fue aprobada — credenciales de acceso",
    text: [
      `Hola ${organizer.name}.`,
      "",
      `La organización "${organization.name}" ya está activa.`,
      "Estas son tus credenciales de acceso:",
      "",
      `Correo: ${organizer.email}`,
      `Contraseña: ${password}`,
      "",
      `Entra aquí: ${loginUrl}`,
      "",
      "Te recomendamos cambiar la contraseña desde Perfil después de iniciar sesión.",
    ].join("\n"),
  });

  return { ok: true };
}
