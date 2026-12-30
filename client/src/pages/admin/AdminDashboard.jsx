import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, formatPrice, orderNumber } from "../../utils/format";
import { getErrorMessage } from "../../utils/errors";

const weekday = (key) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("en-NG", { weekday: "short" });

function StatCard({ label, value, tone = "" }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold ${tone}`}>{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [result, setResult] = useState({ data: null, error: "" });

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setResult({ data: res.data, error: "" }))
      .catch((err) => setResult({ data: null, error: getErrorMessage(err) }));
  }, []);

  const { data, error } = result;

  if (error) {
    return <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const max = Math.max(...data.last7Days.map((d) => d.revenue), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Revenue" value={formatPrice(data.revenue)} tone="text-hp" />
        <StatCard label="Paid orders" value={data.paidOrders} />
        <StatCard label="To fulfil" value={data.toFulfil} tone={data.toFulfil > 0 ? "text-amber-600" : ""} />
        <StatCard label="Products" value={data.totalProducts} />
        <StatCard label="Out of stock" value={data.outOfStock} tone={data.outOfStock > 0 ? "text-red-600" : ""} />
        <StatCard label="Customers" value={data.customers} />
      </div>

      {/* 7-day sales */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <h2 className="font-bold">Sales, last 7 days</h2>
        <div className="mt-4 flex h-48 items-end gap-2 sm:gap-4">
          {data.last7Days.map((d) => (
            <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div
                title={`${formatPrice(d.revenue)} from ${d.orders} order(s)`}
                className="w-full rounded-t-md bg-hp transition-all"
                style={{ height: `${d.revenue > 0 ? Math.max((d.revenue / max) * 100, 4) : 1}%`, opacity: d.revenue > 0 ? 1 : 0.25 }}
              />
              <span className="text-xs font-medium text-slate-600">{weekday(d.date)}</span>
              <span className="text-[11px] text-slate-400">{d.orders} order{d.orders === 1 ? "" : "s"}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Low stock */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="font-bold">Low stock</h2>
          {data.lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Nothing is running low. 👍</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {data.lowStock.map((p) => (
                <li key={p._id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link to={`/admin/products/${p.slug}/edit`} className="line-clamp-1 text-sm font-medium hover:text-hp">
                    {p.name}
                  </Link>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent orders */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Recent orders</h2>
            <Link to="/admin/orders" className="text-sm text-hp hover:underline">View all</Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {data.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{orderNumber(o._id)}</p>
                    <p className="truncate text-xs text-slate-500">
                      {o.user?.name || "Deleted user"} · {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-bold">{formatPrice(o.totalPrice)}</span>
                    <StatusBadge kind="payment" value={o.paymentStatus} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}