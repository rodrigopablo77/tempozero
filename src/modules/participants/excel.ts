import * as XLSX from "xlsx";
import {
  inferGenderFromCategory,
  normalizePersonName,
} from "@/modules/participants/helpers";
import type { ParticipantProfileInput } from "@/modules/participants/profile";

const COLUMN_ALIASES = {
  email: ["email", "correo", "e-mail", "mail"],
  firstName: ["nombre", "name", "first_name", "firstname"],
  lastName: ["apellido", "apellidos", "last_name", "lastname"],
  birthDate: ["fecha de nacimiento", "fecha_nacimiento", "birthdate", "birth_date", "nacimiento"],
  phone: ["telefono", "teléfono", "phone", "celular", "whatsapp"],
  category: ["categoria", "categoría", "category"],
} as const;

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function pickColumn(headers: string[], aliases: readonly string[]): string | null {
  for (const alias of aliases) {
    const normalizedAlias = normalizeHeader(alias);
    const found = headers.find((header) => normalizeHeader(header) === normalizedAlias);
    if (found) return found;
  }
  return null;
}

/** Acepta M/D/YY, D/M/YY ambiguo y fechas Excel serial. Prefiere M/D cuando ambos son válidos y day>12. */
export function parseExcelBirthDate(raw: unknown): string | null {
  if (raw == null || raw === "") return null;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    const parsed = XLSX.SSF.parse_date_code(raw);
    if (!parsed) return null;
    const iso = `${String(parsed.y).padStart(4, "0")}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}`;
    return Number.isNaN(new Date(`${iso}T12:00:00Z`).getTime()) ? null : iso;
  }

  const s = String(raw).trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return s;

  const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!slash) return null;
  let a = Number(slash[1]);
  let b = Number(slash[2]);
  let year = Number(slash[3]);
  if (year < 100) year += year >= 50 ? 1900 : 2000;

  // Si el primer número > 12, es D/M; si el segundo > 12, es M/D; si no, asumimos M/D (formato del Excel adjunto).
  let month: number;
  let day: number;
  if (a > 12 && b <= 12) {
    day = a;
    month = b;
  } else {
    month = a;
    day = b;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const iso = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return Number.isNaN(new Date(`${iso}T12:00:00Z`).getTime()) ? null : iso;
}

export function parseParticipantWorkbook(buffer: ArrayBuffer | Buffer): {
  ok: true;
  rows: ParticipantProfileInput[];
  skipped: number;
} | { ok: false; message: string } {
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: "buffer", cellDates: false });
  } catch {
    return { ok: false, message: "No se pudo leer el archivo Excel." };
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return { ok: false, message: "El Excel no tiene hojas." };
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return { ok: false, message: "No se encontró la primera hoja del Excel." };

  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
    raw: true,
  });
  if (rawRows.length === 0) {
    return { ok: false, message: "El Excel no tiene filas de datos." };
  }

  const headers = Object.keys(rawRows[0] ?? {});
  const emailCol = pickColumn(headers, COLUMN_ALIASES.email);
  const firstCol = pickColumn(headers, COLUMN_ALIASES.firstName);
  const lastCol = pickColumn(headers, COLUMN_ALIASES.lastName);
  const birthCol = pickColumn(headers, COLUMN_ALIASES.birthDate);
  const phoneCol = pickColumn(headers, COLUMN_ALIASES.phone);
  const categoryCol = pickColumn(headers, COLUMN_ALIASES.category);

  if (!emailCol || !firstCol || !lastCol) {
    return {
      ok: false,
      message: "El Excel debe incluir columnas Email/Correo, Nombre y Apellido.",
    };
  }

  const rows: ParticipantProfileInput[] = [];
  const seen = new Set<string>();
  let skipped = 0;

  for (const raw of rawRows) {
    const email = String(raw[emailCol] ?? "")
      .trim()
      .toLowerCase();
    const firstName = normalizePersonName(String(raw[firstCol] ?? ""));
    const lastName = normalizePersonName(String(raw[lastCol] ?? ""));
    if (!email.includes("@") || !firstName || !lastName) {
      skipped += 1;
      continue;
    }
    const key = `${email}|${firstName.toLowerCase()}|${lastName.toLowerCase()}`;
    if (seen.has(key)) {
      skipped += 1;
      continue;
    }
    seen.add(key);

    const category = categoryCol ? String(raw[categoryCol] ?? "").trim() || null : null;
    rows.push({
      email,
      firstName,
      lastName,
      birthDate: birthCol ? parseExcelBirthDate(raw[birthCol]) : null,
      phone: phoneCol ? String(raw[phoneCol] ?? "").trim() || null : null,
      gender: inferGenderFromCategory(category),
      lastCategory: category,
    });
  }

  if (rows.length === 0) {
    return { ok: false, message: "No se encontraron filas válidas con correo y nombre." };
  }

  return { ok: true, rows, skipped };
}

function xmlEscape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function cellXml(value: string) {
  return `<Cell><Data ss:Type="String">${xmlEscape(value)}</Data></Cell>`;
}

export function buildParticipantProfilesExcel(
  rows: Array<{
    firstName: string;
    lastName: string;
    email: string;
    birthDate: string | null;
    phone: string | null;
    gender: string | null;
    lastCategory: string | null;
  }>,
): { filename: string; body: string } {
  const headers = ["Nombre", "Apellido", "Fecha de nacimiento", "Telefono", "Email", "Categoria", "Genero"];
  const dataRows = rows.map((row) => [
    row.firstName,
    row.lastName,
    row.birthDate ?? "",
    row.phone ?? "",
    row.email,
    row.lastCategory ?? "",
    row.gender === "male" ? "Varonil" : row.gender === "female" ? "Femenil" : "",
  ]);
  const sheetRows = [headers, ...dataRows]
    .map((cells) => `<Row>${cells.map((cell) => cellXml(cell)).join("")}</Row>`)
    .join("");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Worksheet ss:Name="Contactos">
  <Table>
${sheetRows}
  </Table>
 </Worksheet>
</Workbook>
`;

  const stamp = new Date().toISOString().slice(0, 10);
  return { filename: `contactos-${stamp}.xls`, body };
}
