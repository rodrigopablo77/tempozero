import { describe, expect, it } from "vitest";
import { DEFAULT_EVENT_BRANDING, resolveEventBranding } from "@/modules/events/branding";

describe("event branding", () => {
  it("usa defaults Tempozero cuando branding vacío", () => {
    const resolved = resolveEventBranding({});
    expect(resolved.theme).toBe(DEFAULT_EVENT_BRANDING.theme);
    expect(resolved.primaryColor).toBe(DEFAULT_EVENT_BRANDING.primaryColor);
    expect(resolved.sponsors).toEqual([]);
  });

  it("conserva patrocinadores con imagen y omite vacíos", () => {
    const resolved = resolveEventBranding({
      primaryColor: "#112233",
      sponsors: [
        { name: "A", url: "https://a.test", imageDataUrl: "data:image/png;base64,xx" },
        { name: "B", url: "", imageDataUrl: "" },
      ],
    });
    expect(resolved.primaryColor).toBe("#112233");
    expect(resolved.sponsors).toHaveLength(1);
    expect(resolved.sponsors[0]?.name).toBe("A");
  });
});
