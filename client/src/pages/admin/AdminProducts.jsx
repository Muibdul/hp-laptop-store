import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Pagination from "../../components/Pagination";
import { formatPrice } from "../../utils/format";
import { getErrorMessage } from "../../utils/errors";

const FALLBACK = "/placeholder-laptop.svg";
const LIMIT = 10;

function StockBadge({ stock }) {
  const style =
    stock === 0 ? "bg-red-100 text-red-700" : stock <= 3 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700";
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {stock === 0 ? "Out of stock" : `${stock} in stock`}
    </span>
  );
}

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const key = `${search}|${page}|${refresh}`;
  const loading = result.key !== key;
  const data = loading ? null : result.data;

  useEffect(() => {
    api
      .get("/products", { params: { search: search || undefined, page, limit: LIMIT } })
      .then((res) => setResult({ key, data: res.data, error: "" }))
      .catch((err) => setResult({ key, data: null, error: getErrorMessage(err) }));
  }, [key, search, page]);

  const onSearch = (e) => {
    e.preventDefault();
    setSearch(String(new FormData(e.currentTarget).get("q")).trim());
    setPage(1);
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This can't be undone.`)) return;
    setDeletingId(product._id);
    setActionError("");
    try {
      await api.delete(`/products/${product._id}`);
      if (data.products.length === 1 && page > 1) setPage(page - 1);
      else setRefresh((n) => n + 1);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={onSearch} className="flex flex-1 gap-2 sm:max-w-md">
          <input
            name="q"
            type="search"
            placeholder="Search laptops, e.g. EliteBook"
            className="flex-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm focus:border-hp focus:outline-none focus:ring-2 focus:ring-hp/20"
          />
          <button className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">
            Search
          </button>
        </form>
        <Link
          to="/admin/products/new"
          className="ml-auto rounded-full bg-hp px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-hp/30 hover:bg-hp-dark"
        >
          + Add laptop
        </Link>
      </div>

      {actionError && (
        <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</p>
      )}
      {!loading && result.error && (
        <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{result.error}</p>
      )}

      {loading && (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      )}

      {data && (
        <>
          <p className="mt-4 text-sm text-slate-500">
            {data.total} laptop{data.total === 1 ? "" : "s"}
            {search && ` matching "${search}"`}
          </p>

          {data.products.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              No laptops found.
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {data.products.map((p) => (
                <li key={p._id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap sm:p-4">
                  <img
                    src={p.images?.[0] || FALLBACK}
                    alt=""
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }}
                    className="h-14 w-16 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-semibold">
                      {p.name} {p.featured && <span title="Featured">⭐</span>}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.series} · {formatPrice(p.price)} · {p.images?.length || 0} image{p.images?.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <StockBadge stock={p.stock} />
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/products/${p.slug}/edit`}
                      className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium hover:bg-slate-100"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => remove(p)}
                      disabled={deletingId === p._id}
                      className="rounded-full border border-red-300 px-4 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingId === p._id ? "..." : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}