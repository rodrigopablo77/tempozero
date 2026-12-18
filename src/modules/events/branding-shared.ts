/** Client-safe branding constants (no DB / Node imports). */
export const MAX_SPONSORS = 36;

export const SPONSOR_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export const MAX_SPONSOR_IMAGE_BYTES = 2 * 1024 * 1024;

export type EventSponsorDraft = {
  id?: string;
  name: string;
  url: string;
  imageDataUrl: string;
};

export function createSponsorId(): string {
  return `sp_${crypto.randomUUID()}`;
}
