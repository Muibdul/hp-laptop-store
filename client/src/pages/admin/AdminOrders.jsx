import { useEffect, useState } from "react";
import api from "../../api/axios";
import Pagination from "../../components/Pagination";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, formatPrice, orderNumber } from "../../utils/format";
import { getErrorMessage } from "../../utils/errors";

const TABS = [
  { key: "all", label: "All", params: {} },
  { key: "fulfil", label: "To fulfil", params: { payment: "paid", status: "processing" } },
  { key: "shipped", label: "Shipped", params: { status: "shipped" } },
  { key: "delivered", label: "Delivered", params: { status: "delivered" } },
  { key: "unpaid", label: "Unpaid", params: { payment: "pending" } },
];

export default function AdminOrders() {
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  const key = `${tab}:${page}`;
  const loading = result.key !== key;

  useEffect(() => {
    const params = { ...TABS.find((t) => t.key === tab).params, page };
    api
      .get("/admin/orders", { params })
      .then((res) => setResult({ key, data: res.data, error: "" }))
      .catch((err) => setResult({ key, data: null, error: getErrorMessage(err) }));
  }, [tab, page, key]);

  const changeTab = (next) => {
    setTab(next);
    setPage(1);
    setActionError("");
  };

  const setStatus = async (order, status) => {
    setBusyId(order._id);
    setActionError("");
    try {
      const { data: updated } = await api.patch(`/admin/orders/${order._id}/status`, { status });
      // Keep the populated customer, only change the status
      setResult((prev) => ({
        ...prev,
        data: {
          ...prev.data,
          orders: prev.data.orders.map((o) => (o._id === order._id ? { ...o, status: updated.status } : o)),
        },
      }));
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const btn = "rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-60";
  const data = loading ? null : result.data;

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => changeTab(t.key)}
            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              tab === t.key ? "border-hp bg-hp text-white" : "border-slate-300 bg-white hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {actionError && (
        <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</p>
      )}

      {!loading && result.error && (
        <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{result.error}</p>
      )}

      {loading && (
        <div className="mt-4 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      )}

      {data && data.orders.length === 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No orders here.
        </div>
      )}

      {data && (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-slate-500">{data.total} order{data.total === 1 ? "" : "s"}</p>

          {data.orders.map((o) => {
            const a = o.shippingAddress;
            const paid = o.paymentStatus === "paid";
            const busy = busyId === o._id;

            return (
              <article key={o._id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{orderNumber(o._id)}</p>
                    <p className="text-xs text-slate-500">{formatDate(o.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge kind="payment" value={o.paymentStatus} />
                    {paid && <StatusBadge value={o.status} />}
                    {o.status === "cancelled" && <StatusBadge value="cancelled" />}
                  </div>
                </div>

                <div className="mt-3 grid gap-4 text-sm md:grid-cols-3">
                  <div>
                    <p className="font-semibold">Customer</p>
                    <p>{o.user?.name || "Deleted user"}</p>
                    <p className="break-all text-slate-500">{o.user?.email}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Deliver to</p>
                    <p>{a.fullName}</p>
                    <p className="text-slate-500">{a.street}, {a.city}, {a.state}</p>
                    <p className="text-slate-500">{a.phone}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Items</p>
                    <ul className="text-slate-600">
                      {o.items.map((it) => (
                        <li key={it.product} className="line-clamp-1">{it.quantity} × {it.name}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-sm">
                    Total <span className="text-lg font-extrabold text-hp">{formatPrice(o.totalPrice)}</span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {paid && o.status === "processing" && (
                      <button disabled={busy} onClick={() => setStatus(o, "shipped")} className={`${btn} bg-hp text-white hover:bg-hp-dark`}>
                        {busy ? "Saving..." : "Mark as shipped"}
                      </button>
                    )}
                    {paid && o.status === "shipped" && (
                      <button disabled={busy} onClick={() => setStatus(o, "delivered")} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>
                        {busy ? "Saving..." : "Mark as delivered"}
                      </button>
                    )}
                    {!paid && o.status !== "cancelled" && (
                      <button
                        disabled={busy}
                        onClick={() => window.confirm("Cancel this unpaid order?") && setStatus(o, "cancelled")}
                        className={`${btn} border border-red-300 text-red-600 hover:bg-red-50`}
                      >
                        Cancel order
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}

          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </div>
      )}
    </div>
  );
}