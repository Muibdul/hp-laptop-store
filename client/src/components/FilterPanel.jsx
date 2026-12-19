
const SERIES = ["Pavilion", "EliteBook", "ProBook", "Victus", "Omen", "Spectre", "Envy", "ZBook", "HP 15"];

export default function FilterPanel({ params, updateParams, onClear }) {
  const selectedSeries = params.get("series") ? params.get("series").split(",") : [];

  // When the URL's price values change (e.g. "Clear all"), this key changes
  // and the price inputs reset themselves to the new values.
  const priceKey = `${params.get("minPrice") || ""}-${params.get("maxPrice") || ""}`;

  const toggleSeries = (s) => {
    const next = selectedSeries.includes(s)
      ? selectedSeries.filter((x) => x !== s)
      : [...selectedSeries, s];
    updateParams({ series: next.join(",") });
  };

  const applyPrice = (e) => {
    const form = e.currentTarget.form;
    updateParams({
      minPrice: form.elements.minPrice.value,
      maxPrice: form.elements.maxPrice.value,
    });
  };

  // Enter just blurs the field, which triggers applyPrice once via onBlur
  const onEnter = (e) => {
    if (e.key === "Enter") e.currentTarget.blur();
  };

  const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none";

  return (
    <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Filters</h2>
        <button onClick={onClear} className="text-sm text-blue-600 hover:underline">
          Clear all
        </button>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium">Series</h3>
        <div className="space-y-2">
          {SERIES.map((s) => (
            <label key={s} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selectedSeries.includes(s)}
                onChange={() => toggleSeries(s)}
                className="h-4 w-4 rounded border-slate-300"
              />
              {s}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium">Price (₦)</h3>
        <form key={priceKey} onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2">
          <input
            type="number"
            name="minPrice"
            min="0"
            placeholder="Min"
            defaultValue={params.get("minPrice") || ""}
            onBlur={applyPrice}
            onKeyDown={onEnter}
            className={inputClass}
          />
          <span className="text-slate-400">–</span>
          <input
            type="number"
            name="maxPrice"
            min="0"
            placeholder="Max"
            defaultValue={params.get("maxPrice") || ""}
            onBlur={applyPrice}
            onKeyDown={onEnter}
            className={inputClass}
          />
        </form>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium">Memory (RAM)</h3>
        <select
          value={params.get("minRam") || ""}
          onChange={(e) => updateParams({ minRam: e.target.value })}
          className={inputClass}
        >
          <option value="">Any</option>
          <option value="8">8GB and above</option>
          <option value="16">16GB and above</option>
          <option value="32">32GB and above</option>
        </select>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium">Storage</h3>
        <select
          value={params.get("minStorage") || ""}
          onChange={(e) => updateParams({ minStorage: e.target.value })}
          className={inputClass}
        >
          <option value="">Any</option>
          <option value="256">256GB and above</option>
          <option value="512">512GB and above</option>
          <option value="1024">1TB and above</option>
        </select>
      </div>
    </div>
  );
}