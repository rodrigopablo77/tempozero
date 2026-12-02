import { pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

/** Directorio de participantes conocidos (importados o inscritos). Un correo puede tener varios nombres. */
export const participantProfiles = pgTable(
  "participant_profile",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    /** `lower(firstName)|lower(lastName)` para unicidad por correo + persona. */
    nameKey: text("name_key").notNull(),
    birthDate: timestamp("birth_date", { withTimezone: true }),
    phone: text("phone"),
    gender: text("gender"),
    lastCategory: text("last_category"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("participant_profile_email_name").on(table.email, table.nameKey)],
);
