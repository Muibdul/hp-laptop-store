import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Reveal from "../components/Reveal";
import StatusBadge from "../components/StatusBadge";
import { formatDate, formatPrice, orderNumber } from "../utils/format";
import { getErrorMessage } from "../utils/errors";
import usePageTitle from "../hooks/usePageTitle"

const FALLBACK = "/placeholder-laptop.svg";

export default function Orders() {
  const [result, setResult] = useState({ orders: null, error: "" });
  const loading = result.orders === null && !result.error;

  usePageTitle("My orders");

  useEffect(() => {
    api
      .get("/orders/mine")
      .then((res) => setResult({ orders: res.data, error: "" }))
      .catch((err) => setResult({ orders: null, error: getErrorMessage(err) }));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">My orders</h1>

      {loading && (
        <div className="mt-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      )}

      {result.error && (
        <p className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{result.error}</p>
      )}

      {result.orders?.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium">You haven't placed any orders yet</p>
          <Link to="/products" className="mt-2 inline-block text-hp hover:underline">Browse laptops</Link>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {result.orders?.map((order, i) => (
          <Reveal key={order._id} delay={Math.min(i, 5) * 0.05}>
            <Link
              to={`/orders/${order._id}`}
              className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-hp hover:shadow-md sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{orderNumber(order._id)}</p>
                  <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge kind="payment" value={order.paymentStatus} />
                  {order.paymentStatus === "paid" && <StatusBadge value={order.status} />}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex -space-x-2">
                  {order.items.slice(0, 3).map((item) => (
                    <img
                      key={item.product}
                      src={item.image || FALLBACK}
                      alt=""
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }}
                      className="h-12 w-14 rounded-lg border-2 border-white bg-white object-contain shadow"
                    />
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    {order.items.reduce((n, it) => n + it.quantity, 0)} item(s)
                  </p>
                  <p className="font-extrabold text-hp">{formatPrice(order.totalPrice)}</p>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}