import {
  MTB_CATEGORY_AGE_HINTS,
  MTB_CATEGORY_GROUPS,
  MTB_CATEGORY_NAMES,
  type MtbGroupKey,
} from "@/modules/events/category-catalog";
import { customCategoryNames } from "@/modules/events/custom-categories";

export function MtbCategoriesField({
  selections,
}: {
  selections: Record<MtbGroupKey, string[]>;
}) {
  return (
    <fieldset className="stack">
      <legend>Categorías MTB</legend>
      <p className="hint">
        Usa el combo para elegir del catálogo (Ctrl/Cmd o toque prolongado en móvil para varias).
        También puedes escribir categorías nuevas, una por línea. La edad se valida el día del evento.
      </p>
      {MTB_CATEGORY_GROUPS.map((group) => {
        const selected = new Set(selections[group.key] ?? []);
        if (selected.has("PRINCIPAINTE")) selected.add("PRINCIPIANTES");
        const custom = customCategoryNames(selections[group.key] ?? [], [
          ...MTB_CATEGORY_NAMES,
          "PRINCIPAINTE",
        ]);
        return (
          <div key={group.key} className="stack">
            <h3>{group.label}</h3>
            <label>
              Catálogo {group.label}
              <select
                className="combo-select"
                name={`mtb_${group.key}`}
                multiple
                defaultValue={[...selected].filter((name) => MTB_CATEGORY_NAMES.includes(name as never))}
                aria-label={`Categorías MTB ${group.label}`}
              >
                {MTB_CATEGORY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name} · {MTB_CATEGORY_AGE_HINTS[name]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Otras categorías {group.label}
              <textarea
                name={`mtb_${group.key}_custom`}
                defaultValue={custom.join("\n")}
                placeholder="Una categoría por línea"
                rows={3}
              />
            </label>
          </div>
        );
      })}
    </fieldset>
  );
}
