"use client";

import { useState } from "react";
import type { EventSponsor } from "@/db/schema/events";
import { MAX_SPONSORS } from "@/modules/events/branding";

type DraftSponsor = {
  key: string;
  name: string;
  url: string;
  imageDataUrl: string;
};

function toDraft(sponsors: EventSponsor[]): DraftSponsor[] {
  return sponsors.map((sponsor, index) => ({
    key: `existing-${index}`,
    name: sponsor.name,
    url: sponsor.url,
    imageDataUrl: sponsor.imageDataUrl,
  }));
}

export function SponsorListEditor({ initialSponsors }: { initialSponsors: EventSponsor[] }) {
  const [rows, setRows] = useState<DraftSponsor[]>(() =>
    initialSponsors.length > 0 ? toDraft(initialSponsors) : [],
  );

  function addRow() {
    if (rows.length >= MAX_SPONSORS) return;
    setRows((current) => [
      ...current,
      { key: `new-${crypto.randomUUID()}`, name: "", url: "", imageDataUrl: "" },
    ]);
  }

  function removeRow(key: string) {
    setRows((current) => current.filter((row) => row.key !== key));
  }

  return (
    <div className="stack">
      <p className="hint">
        Agrega o quita patrocinadores según necesites. Solo se publican los que tengan imagen. Máximo{" "}
        {MAX_SPONSORS}.
      </p>
      <input type="hidden" name="sponsorCount" value={rows.length} />
      <div className="sponsor-grid">
        {rows.map((row, index) => (
          <div key={row.key} className="stack card" style={{ padding: 12 }}>
            <div className="inline-actions" style={{ justifyContent: "space-between" }}>
              <p className="hint">Patrocinador {index + 1}</p>
              <button type="button" className="ghost" onClick={() => removeRow(row.key)}>
                Eliminar
              </button>
            </div>
            {row.imageDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={row.imageDataUrl} alt="" style={{ maxWidth: "100%", maxHeight: 72 }} />
            ) : null}
            <input type="hidden" name={`sponsorImageExisting_${index}`} value={row.imageDataUrl} />
            <label>
              Imagen
              <input
                name={`sponsorImage_${index}`}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
              />
            </label>
            <label>
              Nombre
              <input
                name={`sponsorName_${index}`}
                defaultValue={row.name}
                onChange={(event) => {
                  const value = event.target.value;
                  setRows((current) =>
                    current.map((item) => (item.key === row.key ? { ...item, name: value } : item)),
                  );
                }}
              />
            </label>
            <label>
              URL
              <input
                name={`sponsorUrl_${index}`}
                type="url"
                defaultValue={row.url}
                placeholder="https://"
                onChange={(event) => {
                  const value = event.target.value;
                  setRows((current) =>
                    current.map((item) => (item.key === row.key ? { ...item, url: value } : item)),
                  );
                }}
              />
            </label>
          </div>
        ))}
      </div>
      {rows.length === 0 ? <p className="empty">Aún no hay patrocinadores. Agrega el primero.</p> : null}
      <button type="button" className="ghost" onClick={addRow} disabled={rows.length >= MAX_SPONSORS}>
        Agregar patrocinador
      </button>
    </div>
  );
}
