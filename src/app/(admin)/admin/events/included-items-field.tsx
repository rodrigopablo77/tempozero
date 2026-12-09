import { APPAREL_CATALOG, parseIncludedItems } from "@/modules/events/included-items";

const EXTRA_OPTIONS = ["Medalla", "Chip", "Bolsa del corredor"] as const;

export function IncludedItemsField({ initialValue }: { initialValue?: string | null }) {
  const initial = parseIncludedItems(initialValue);
  const selectedExtras = new Set(initial.extras);
  const apparelByCode = new Map(initial.apparel.map((item) => [item.code, new Set(item.sizes)]));

  return (
    <fieldset className="stack">
      <legend>Artículos incluidos</legend>
      <p className="hint">
        Elige extras y tallas con combos compactos. Marca jersey o playera para ofrecer tallas en la
        inscripción.
      </p>

      <label>
        Extras
        <select
          className="combo-select"
          name="includedExtra"
          multiple
          defaultValue={EXTRA_OPTIONS.filter((name) => selectedExtras.has(name))}
          aria-label="Artículos extras incluidos"
        >
          {EXTRA_OPTIONS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      {APPAREL_CATALOG.map((item) => {
        const selectedSizes = apparelByCode.get(item.code);
        const checked = Boolean(selectedSizes);
        return (
          <div key={item.code} className="apparel-block stack">
            <label className="switch-row">
              <input
                className="apparel-toggle"
                type="checkbox"
                name={`apparel_${item.code}`}
                defaultChecked={checked}
              />
              <span>
                {item.category} · {item.label}{" "}
                <span className="hint">({item.code})</span>
              </span>
            </label>
            <label>
              Tallas disponibles ({item.label})
              <select
                className="combo-select"
                name={`apparel_size_${item.code}`}
                multiple
                defaultValue={
                  selectedSizes
                    ? item.sizes.filter((size) => selectedSizes.has(size))
                    : [...item.sizes]
                }
                aria-label={`Tallas ${item.label}`}
              >
                {item.sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>
        );
      })}
    </fieldset>
  );
}
