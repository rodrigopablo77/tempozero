import { readFileSync } from "node:fs";
import { join } from "node:path";
import { count } from "drizzle-orm";
import { getDb } from "@/db/client";
import { participantProfiles } from "@/db/schema/participants";
import {
  inferGenderFromCategory,
  normalizePersonName,
  participantNameKey,
} from "@/modules/participants/helpers";
import { upsertParticipantProfile } from "@/modules/participants/profile";

type SeedRow = {
  email: string;
  firstName: string;
  lastName: string;
  birthDate?: string | null;
  phone?: string | null;
  gender?: "male" | "female" | null;
  lastCategory?: string | null;
};

const BATCH_SIZE = 100;

function loadSeedRows(): SeedRow[] {
  const filePath = join(process.cwd(), "scripts/data/participant-profiles.json");
  return JSON.parse(readFileSync(filePath, "utf8")) as SeedRow[];
}

export async function countParticipantProfiles(): Promise<number> {
  const db = getDb();
  const [row] = await db.select({ value: count() }).from(participantProfiles);
  return Number(row?.value ?? 0);
}

/** Carga el JSON solo si la tabla está vacía (o con force=true usando upserts). */
export async function seedParticipantProfiles(options?: {
  force?: boolean;
}): Promise<{ imported: number; skipped: number; total: number; skippedBecauseNotEmpty?: boolean }> {
  const force = options?.force === true;
  const existing = await countParticipantProfiles();
  if (!force && existing > 0) {
    console.log(`Directorio de participantes ya tiene ${existing} filas; seed omitido.`);
    return { imported: 0, skipped: 0, total: 0, skippedBecauseNotEmpty: true };
  }

  const rows = loadSeedRows();

  if (!force) {
    let imported = 0;
    let skipped = 0;
    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const chunk = rows.slice(i, i + BATCH_SIZE);
      const values = [];
      for (const row of chunk) {
        const email = row.email.trim().toLowerCase();
        const firstName = normalizePersonName(row.firstName);
        const lastName = normalizePersonName(row.lastName);
        if (!email.includes("@") || !firstName || !lastName) {
          skipped += 1;
          continue;
        }
        const birthDate = row.birthDate?.trim() || null;
        values.push({
          email,
          firstName,
          lastName,
          nameKey: participantNameKey(firstName, lastName),
          birthDate: birthDate ? new Date(`${birthDate}T12:00:00`) : null,
          phone: row.phone?.trim() || null,
          gender: row.gender ?? inferGenderFromCategory(row.lastCategory),
          lastCategory: row.lastCategory?.trim() || null,
        });
      }
      if (values.length === 0) continue;
      await getDb()
        .insert(participantProfiles)
        .values(values)
        .onConflictDoNothing({
          target: [participantProfiles.email, participantProfiles.nameKey],
        });
      imported += values.length;
    }
    console.log(
      `Seed automático: ${imported} participantes insertados (${skipped} omitidos de ${rows.length}).`,
    );
    return { imported, skipped, total: rows.length };
  }

  let imported = 0;
  let skipped = 0;
  for (const row of rows) {
    const gender = row.gender ?? inferGenderFromCategory(row.lastCategory);
    const result = await upsertParticipantProfile({
      email: row.email,
      firstName: row.firstName,
      lastName: row.lastName,
      birthDate: row.birthDate,
      phone: row.phone,
      gender,
      lastCategory: row.lastCategory,
    });
    if (result) imported += 1;
    else skipped += 1;
  }
  console.log(`Participantes procesados: ${imported}. Omitidos: ${skipped}. Total en archivo: ${rows.length}.`);
  return { imported, skipped, total: rows.length };
}
