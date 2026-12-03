import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseExcelBirthDate, parseParticipantWorkbook } from "@/modules/participants/excel";

describe("import Excel de contactos", () => {
  it("parsea fechas M/D/YY y seriales de Excel", () => {
    expect(parseExcelBirthDate("3/7/89")).toBe("1989-03-07");
    expect(parseExcelBirthDate("4/28/85")).toBe("1985-04-28");
    expect(parseExcelBirthDate("28/4/85")).toBe("1985-04-28");
    expect(parseExcelBirthDate(33600)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("lee columnas Nombre/Apellido/Email del libro", () => {
    const sheet = XLSX.utils.json_to_sheet([
      {
        Nombre: "Pablo",
        Apellido: "Aburto García",
        "Fecha de nacimiento": "3/7/89",
        Telefono: "2213301352",
        Email: "servicioautomotrizj@hotmail.com",
        Categoria: "MAMUT",
      },
      {
        Nombre: "Ezequiel",
        Apellido: "Aburto Meza",
        "Fecha de nacimiento": "11/8/13",
        Telefono: "2213301352",
        Email: "servicioautomotrizj@hotmail.com",
        Categoria: "PRINCIPIANTE VARONIL",
      },
      {
        Nombre: "Sin",
        Apellido: "Correo",
        Email: null,
        Categoria: "LIBRE",
      },
    ]);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Base unificada");
    const buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const parsed = parseParticipantWorkbook(buffer);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.skipped).toBe(1);
    expect(parsed.rows[0]?.email).toBe("servicioautomotrizj@hotmail.com");
    expect(parsed.rows[0]?.firstName).toBe("Pablo");
    expect(parsed.rows[1]?.gender).toBe("male");
  });
});
