/**
 * Importa el directorio de participantes desde scripts/data/participant-profiles.json.
 * Uso: npm run db:seed-participants
 * Por defecto solo carga si la tabla está vacía. Con --force hace upsert fila a fila.
 * Requiere DATABASE_URL.
 */
import { seedParticipantProfiles } from "../src/modules/participants/seed";

async function main() {
  if (!process.env.DATABASE_URL && !process.env.DATABASE_URL_UNPOOLED) {
    console.error("DATABASE_URL (o DATABASE_URL_UNPOOLED) no está configurada.");
    process.exit(1);
  }
  if (!process.env.DATABASE_URL && process.env.DATABASE_URL_UNPOOLED) {
    process.env.DATABASE_URL = process.env.DATABASE_URL_UNPOOLED;
  }

  const force = process.argv.includes("--force");
  await seedParticipantProfiles({ force });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
