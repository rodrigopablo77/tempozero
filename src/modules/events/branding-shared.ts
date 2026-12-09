/** Client-safe branding constants (no DB / Node imports). */
export const MAX_SPONSORS = 36;

export type EventSponsorDraft = {
  name: string;
  url: string;
  imageDataUrl: string;
};
