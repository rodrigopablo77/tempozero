import {
  RUNNING_CATEGORY_AGE_HINTS,
  RUNNING_CATEGORY_GROUPS,
  RUNNING_CATEGORY_NAMES,
  type RunningGroupKey,
} from "@/modules/events/category-catalog";
import { customCategoryNames } from "@/modules/events/custom-categories";

export function RunningCategoriesField({
  selections,
}: {
  selections: Record<RunningGroupKey, string[]>;
}) {
  return (
    <fieldset className="stack">
      <legend>Categorías Running</legend>
      <p className="hint">
        Usa el combo para elegir del catálogo (Ctrl/Cmd o toque prolongado en móvil para varias).
        También puedes escribir categorías nuevas, una por línea. La edad se valida el día del evento.
      </p>
      {RUNNING_CATEGORY_GROUPS.map((group) => {
        const selected = new Set(selections[group.key] ?? []);
        const custom = customCategoryNames(selections[group.key] ?? [], RUNNING_CATEGORY_NAMES);
        return (
          <div key={group.key} className="stack">
            <h3>{group.label}</h3>
            <label>
              Catálogo {group.label}
              <select
                className="combo-select"
                name={`running_${group.key}`}
                multiple
                defaultValue={[...selected].filter((name) =>
                  RUNNING_CATEGORY_NAMES.includes(name as never),
                )}
                aria-label={`Categorías Running ${group.label}`}
              >
                {RUNNING_CATEGORY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name} · {RUNNING_CATEGORY_AGE_HINTS[name]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Otras categorías {group.label}
              <textarea
                name={`running_${group.key}_custom`}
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
