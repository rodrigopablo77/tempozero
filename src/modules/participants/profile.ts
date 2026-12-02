import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { participantProfiles } from "@/db/schema/participants";
import { normalizeEmail } from "@/modules/access/tokens";
import type { ParticipantGender } from "@/modules/events/types";
import {
  birthDateToIso,
  fillMissingProfileFields,
  normalizePersonName,
  parseGenderValue,
  participantNameKey,
} from "@/modules/participants/helpers";

export type ParticipantProfileInput = {
  email: string;
  firstName: string;
  lastName: string;
  birthDate?: string | null;
  phone?: string | null;
  gender?: ParticipantGender | null;
  lastCategory?: string | null;
};

export type ParticipantProfileView = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  birthDate: string | null;
  phone: string | null;
  gender: ParticipantGender | null;
  lastCategory: string | null;
};

function toView(row: typeof participantProfiles.$inferSelect): ParticipantProfileView {
  return {
    id: row.id,
    email: row.email,
    firstName: row.firstName,
    lastName: row.lastName,
    birthDate: birthDateToIso(row.birthDate),
    phone: row.phone,
    gender: parseGenderValue(row.gender),
    lastCategory: row.lastCategory,
  };
}

export async function listProfilesByEmail(email: string): Promise<ParticipantProfileView[]> {
  const normalized = normalizeEmail(email);
  if (!normalized.includes("@")) return [];
  const db = getDb();
  const rows = await db
    .select()
    .from(participantProfiles)
    .where(eq(participantProfiles.email, normalized))
    .orderBy(asc(participantProfiles.firstName), asc(participantProfiles.lastName));
  return rows.map(toView);
}

export async function upsertParticipantProfile(input: ParticipantProfileInput): Promise<ParticipantProfileView | null> {
  const email = normalizeEmail(input.email);
  const firstName = normalizePersonName(input.firstName);
  const lastName = normalizePersonName(input.lastName);
  if (!email.includes("@") || !firstName || !lastName) return null;

  const nameKey = participantNameKey(firstName, lastName);
  const birthDate = birthDateToIso(input.birthDate ?? null);
  const phone = input.phone?.trim() || null;
  const gender = input.gender ?? null;
  const lastCategory = input.lastCategory?.trim() || null;
  const db = getDb();

  const [existing] = await db
    .select()
    .from(participantProfiles)
    .where(and(eq(participantProfiles.email, email), eq(participantProfiles.nameKey, nameKey)))
    .limit(1);

  if (!existing) {
    const [created] = await db
      .insert(participantProfiles)
      .values({
        email,
        firstName,
        lastName,
        nameKey,
        birthDate: birthDate ? new Date(`${birthDate}T12:00:00`) : null,
        phone,
        gender,
        lastCategory,
      })
      .returning();
    return created ? toView(created) : null;
  }

  const filled = fillMissingProfileFields(
    {
      firstName: existing.firstName,
      lastName: existing.lastName,
      birthDate: birthDateToIso(existing.birthDate),
      phone: existing.phone,
      gender: parseGenderValue(existing.gender),
      lastCategory: existing.lastCategory,
    },
    {
      firstName,
      lastName,
      birthDate,
      phone,
      gender,
      lastCategory,
    },
    ["firstName", "lastName", "birthDate", "phone", "gender", "lastCategory"],
  );

  if (!filled.changed) return toView(existing);

  const [updated] = await db
    .update(participantProfiles)
    .set({
      firstName: filled.next.firstName,
      lastName: filled.next.lastName,
      birthDate: filled.next.birthDate ? new Date(`${filled.next.birthDate}T12:00:00`) : null,
      phone: filled.next.phone,
      gender: filled.next.gender,
      lastCategory: filled.next.lastCategory,
      updatedAt: new Date(),
    })
    .where(eq(participantProfiles.id, existing.id))
    .returning();

  return updated ? toView(updated) : toView(existing);
}

export {
  fillMissingProfileFields,
  inferGenderFromCategory,
  isCategoryFieldLabel,
  isPhoneFieldLabel,
  normalizePersonName,
  participantNameKey,
} from "@/modules/participants/helpers";
