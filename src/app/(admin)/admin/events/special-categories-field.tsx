import { SPECIAL_CATEGORY_NAMES } from "@/modules/events/category-catalog";
import { customCategoryNames } from "@/modules/events/custom-categories";

export function SpecialCategoriesField({ selections }: { selections: string[] }) {
  const selected = new Set(selections);
  const custom = customCategoryNames(selections, SPECIAL_CATEGORY_NAMES);
  return (
    <fieldset className="stack">
      <legend>Categorías especiales</legend>
      <p className="hint">
        Usa el combo para elegir del catálogo. También puedes escribir categorías nuevas, una por
        línea.
      </p>
      <label>
        Catálogo especiales
        <select
          className="combo-select"
          name="special_category"
          multiple
          defaultValue={[...selected].filter((name) => SPECIAL_CATEGORY_NAMES.includes(name as never))}
          aria-label="Categorías especiales"
        >
          {SPECIAL_CATEGORY_NAMES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Otras categorías especiales
        <textarea
          name="special_category_custom"
          defaultValue={custom.join("\n")}
          placeholder="Una categoría por línea"
          rows={3}
        />
      </label>
    </fieldset>
  );
}
