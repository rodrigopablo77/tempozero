import { describe, expect, it } from "vitest";
import { buildConfirmationSummaryLines, buildWaiverLines, buildWaiverPdf } from "@/modules/events/waiver-pdf";

describe("carta de exoneración", () => {
  it("incluye evento y participante", () => {
    const lines = buildWaiverLines({
      eventName: "Carrera Norte",
      eventDate: "26 de octubre de 2026",
      venue: "Bosque",
      competitionName: "10K",
      firstName: "Ana",
      lastName: "López",
      gender: "Femenil",
      birthDate: "1 de enero de 1990",
      email: "ana@example.com",
      category: "LIBRE",
      issuedAt: "26 de octubre de 2026",
    });
    expect(lines.join("\n")).toContain("Carrera Norte");
    expect(lines.join("\n")).toContain("Ana López");
    expect(lines.join("\n")).toContain("CARTA DE CONSENTIMIENTO Y EXONERACIÓN DE RESPONSABILIDAD");
    expect(lines.join("\n")).toContain("Asunción de Riesgos:");
    expect(lines.join("\n")).toContain("Derechos de Imagen y Video:");
    expect(lines.join("\n")).toContain("NOMBRE Y FIRMA DE CONFORMIDAD");
  });

  it("el resumen del correo omite las cláusulas legales", () => {
    const data = {
      eventName: "Carrera Norte",
      eventDate: "26 de octubre de 2026",
      venue: "Bosque",
      competitionName: "10K",
      firstName: "Ana",
      lastName: "López",
      gender: "Femenil",
      birthDate: "1 de enero de 1990",
      email: "ana@example.com",
      category: "LIBRE",
      issuedAt: "26 de octubre de 2026",
    };
    const summary = buildConfirmationSummaryLines(data).join("\n");
    expect(summary).toContain("Ana López");
    expect(summary).not.toContain("Asunción de Riesgos");
    expect(summary).not.toContain("En pleno uso");
    expect(summary).not.toContain("NOMBRE Y FIRMA");
  });

  it("el texto del correo conserva la fecha de emisión y omite la exoneración", async () => {
    const { confirmationPlainText } = await import("@/modules/events/confirmation-email");
    const text = confirmationPlainText({
      statusLabel: "Inscripción confirmada",
      summaryText: "Participante: Ana López",
      confirmUrl: "https://tempozero.site/eventos/1/confirmacion/2",
      bib: null,
      waiver: {
        eventName: "Carrera Norte",
        eventDate: "26 de octubre de 2026",
        venue: "Bosque",
        competitionName: "10K",
        firstName: "Ana",
        lastName: "López",
        gender: "Femenil",
        birthDate: "1 de enero de 1990",
        email: "ana@example.com",
        category: "LIBRE",
        issuedAt: "16 de diciembre de 2026, 11:00",
      },
      issuedAtLine: "Fecha de emisión: 16 de diciembre de 2026, 11:00",
    });
    expect(text).not.toContain("Asunción de Riesgos");
    expect(text).toContain("Fecha de emisión: 16 de diciembre de 2026, 11:00");
  });

  it("genera un PDF descargable", () => {
    const pdf = buildWaiverPdf(buildWaiverLines({
      eventName: "Carrera Norte",
      eventDate: "26 de octubre de 2026",
      venue: "Bosque",
      competitionName: "10K",
      firstName: "Ana",
      lastName: "Lopez",
      gender: "Femenil",
      birthDate: "1 de enero de 1990",
      email: "ana@example.com",
      category: "LIBRE",
      issuedAt: "26 de octubre de 2026",
    }));
    const header = new TextDecoder().decode(pdf.slice(0, 8));
    expect(header).toBe("%PDF-1.4");
    expect(new TextDecoder().decode(pdf)).toContain("Carrera Norte");
  });
});
