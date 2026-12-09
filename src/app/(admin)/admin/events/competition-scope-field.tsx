"use client";

import { useState } from "react";

type CompetitionOption = { id: string; name: string };

/** Toggle + compact multi-select combo for competition scope. */
export function CompetitionScopeField({
  competitions,
  selectedIds = [],
  name = "competitionIds",
}: {
  competitions: CompetitionOption[];
  selectedIds?: string[];
  name?: string;
}) {
  const [specific, setSpecific] = useState(selectedIds.length > 0);

  return (
    <div className="stack">
      <label className="switch-row">
        <input
          type="checkbox"
          checked={specific}
          onChange={(event) => setSpecific(event.target.checked)}
        />
        Competencia específica
      </label>
      {specific ? (
        <label>
          Aplica a estas competencias
          {competitions.length === 0 ? (
            <p className="hint">Todavía no hay competencias en este evento.</p>
          ) : (
            <select
              className="combo-select"
              name={name}
              multiple
              defaultValue={selectedIds}
              aria-label="Competencias aplicables"
            >
              {competitions.map((competition) => (
                <option key={competition.id} value={competition.id}>
                  {competition.name}
                </option>
              ))}
            </select>
          )}
        </label>
      ) : null}
    </div>
  );
}
