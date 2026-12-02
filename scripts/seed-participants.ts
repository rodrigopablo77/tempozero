/**
 * Importa el directorio de participantes desde scripts/data/participant-profiles.json.
 * Uso: npm run db:seed-participants
 * Requiere DATABASE_URL.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { inferGenderFromCategory } from "../src/modules/participants/helpers";
import { upsertParticipantProfile } from "../src/modules/participants/profile";

type SeedRow = {
  email: string;
  firstName: string;
  lastName: string;
  birthDate?: string | null;
  phone?: string | null;
  gender?: "male" | "female" | null;
  lastCategory?: string | null;
};

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL no está configurada.");
    process.exit(1);
  }

  const filePath = join(process.cwd(), "scripts/data/participant-profiles.json");
  const rows = JSON.parse(readFileSync(filePath, "utf8")) as SeedRow[];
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
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
