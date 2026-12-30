import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import FilterPanel from "../components/FilterPanel";
import Pagination from "../components/Pagination";
import Reveal from "../components/Reveal";
import usePageTitle from "../hooks/usePageTitle"

const FILTER_KEYS = ["series", "minPrice", "maxPrice", "minRam", "minStorage", "search"];
const EMPTY = { products: [], page: 1, pages: 1, total: 0 };

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  
  usePageTitle("Laptops");

  // The result remembers which query it belongs to.
  // If it doesn't match the current query, we are still loading.
  const [result, setResult] = useState({ query: null, data: null, error: "" });

  const query = params.toString();
  const loading = result.query !== query;
  const error = loading ? "" : result.error;
  const data = result.data ?? EMPTY;

  useEffect(() => {
    const controller = new AbortController();

    api
      .get(`/products?${query}`, { signal: controller.signal })
      .then((res) => setResult({ query, data: res.data, error: "" }))
      .catch((err) => {
        if (err.name === "CanceledError") return;
        setResult({ query, data: null, error: "Could not load laptops. Please try again." });
      });

    return () => controller.abort();
  }, [query]);

  const updateParams = (changes, keepPage = false) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value == null) next.delete(key);
      else next.set(key, value);
    });
    if (!keepPage) next.delete("page"); // any filter change goes back to page 1
    setParams(next);
  };

  const clearAll = () => {
    const next = new URLSearchParams();
    if (params.get("sort")) next.set("sort", params.get("sort"));
    setParams(next);
  };

  const goToPage = (p) => {
    updateParams({ page: p }, true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSearch = (e) => {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get("search");
    updateParams({ search: String(value).trim() });
  };

  const activeFilters = FILTER_KEYS.filter((k) => params.get(k)).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Reveal>
        <h1 className="text-3xl font-extrabold">HP Laptops</h1>
        <p className="mt-1 text-sm text-slate-500">Find the right machine for work, school or play.</p>
      </Reveal>

      {/* Search: the key resets the box when the URL's search value changes */}
      <form key={params.get("search") || ""} onSubmit={onSearch} className="mt-4 flex gap-2">
        <input
          type="search"
          name="search"
          defaultValue={params.get("search") || ""}
          placeholder="Search laptops, e.g. EliteBook"
          className="flex-1 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm focus:border-hp focus:outline-none focus:ring-2 focus:ring-hp/20"
        />
        <button className="rounded-full bg-hp px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-hp-dark">
          Search
        </button>
      </form>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Filters: collapsible on mobile, always visible on desktop */}
        <aside>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="mb-3 w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium lg:hidden"
          >
            {showFilters ? "Hide filters" : `Show filters${activeFilters ? ` (${activeFilters})` : ""}`}
          </button>
          <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <FilterPanel params={params} updateParams={updateParams} onClear={clearAll} />
          </div>
        </aside>

        {/* Results */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {loading ? "Loading..." : `${data.total} laptop${data.total === 1 ? "" : "s"} found`}
            </p>
            <select
              value={params.get("sort") || "newest"}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-hp focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!error && loading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          )}

          {!error && !loading && data.products.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-medium">No laptops match your filters</p>
              <button onClick={clearAll} className="mt-2 text-sm text-hp hover:underline">
                Clear filters
              </button>
            </div>
          )}

          {!error && !loading && data.products.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {data.products.map((p, i) => (
                  <Reveal key={p._id} delay={(i % 3) * 0.08} className="h-full">
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={goToPage} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}