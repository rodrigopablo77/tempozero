const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "a",
  "div",
  "span",
]);

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function looksLikeHtml(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value);
}

/** Convierte texto plano legacy a HTML de párrafos. */
export function plainTextToDescriptionHtml(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replaceAll("\n", "<br>")}</p>`)
    .join("");
}

/** Sanitiza HTML del editor de descripción (lista blanca mínima). */
export function sanitizeDescriptionHtml(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (!looksLikeHtml(trimmed)) return plainTextToDescriptionHtml(trimmed);

  let html = trimmed
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  html = html.replace(/<\/?([a-z0-9]+)(\s[^>]*)?>/gi, (full, tagName: string, attrs = "") => {
    const tag = tagName.toLowerCase();
    const closing = full.startsWith("</");
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (closing) return `</${tag}>`;
    if (tag === "br") return "<br>";
    if (tag === "a") {
      const hrefMatch = attrs.match(/\shref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = (hrefMatch?.[2] ?? hrefMatch?.[3] ?? hrefMatch?.[4] ?? "").trim();
      if (!href || !/^https?:\/\//i.test(href)) return "<a>";
      return `<a href="${escapeHtml(href)}" rel="noopener noreferrer" target="_blank">`;
    }
    if (tag === "p" || tag === "div") {
      const align = attrs.match(/text-align\s*:\s*(left|center|right|justify)/i);
      if (align?.[1]) {
        return `<${tag} style="text-align: ${align[1].toLowerCase()}">`;
      }
    }
    return `<${tag}>`;
  });

  return html.trim();
}

/** HTML listo para mostrar en la ficha pública (soporta texto plano legado). */
export function descriptionHtmlForDisplay(raw: string | null | undefined): string {
  const value = String(raw ?? "").trim();
  if (!value) return "";
  return sanitizeDescriptionHtml(value);
}
