import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import { formatDate, formatPrice, orderNumber } from "../utils/format";
import { getErrorMessage } from "../utils/errors";
import { startPayment } from "../utils/payment";

const FALLBACK = "/placeholder-laptop.svg";
const STEPS = [
  ["pending", "Order placed"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
];

export default function OrderDetails() {
  const { id } = useParams();
  const [result, setResult] = useState({ id: null, order: null, error: "" });
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  const loading = result.id !== id;

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setResult({ id, order: res.data, error: "" }))
      .catch((err) => setResult({ id, order: null, error: getErrorMessage(err, "Order not found") }));
  }, [id]);

  const pay = async () => {
    setPaying(true);
    setPayError("");
    try {
      await startPayment(id);
    } catch (err) {
      setPayError(getErrorMessage(err));
      setPaying(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-8"><div className="h-96 animate-pulse rounded-2xl bg-slate-200" /></div>;
  }

  if (!result.order) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold">Order not found</h1>
        <p className="mt-2 text-slate-600">{result.error}</p>
        <Link to="/orders" className="mt-6 inline-block text-hp hover:underline">Back to my orders</Link>
      </div>
    );
  }

  const order = result.order;
  const a = order.shippingAddress;
  const unpaid = order.paymentStatus !== "paid" && order.status !== "cancelled";
  const stepIndex = STEPS.findIndex(([key]) => key === order.status);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/orders" className="text-sm text-slate-500 hover:text-hp">← All orders</Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Order {orderNumber(order._id)}</h1>
          <p className="text-sm text-slate-500">Placed {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <StatusBadge kind="payment" value={order.paymentStatus} />
          {order.paymentStatus === "paid" && <StatusBadge value={order.status} />}
          {order.status === "cancelled" && <StatusBadge value="cancelled" />}
        </div>
      </div>

      {unpaid && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-800">This order hasn't been paid yet.</p>
          <button
            onClick={pay}
            disabled={paying}
            className="rounded-full bg-hp px-6 py-2 text-sm font-semibold text-white hover:bg-hp-dark disabled:opacity-60"
          >
            {paying ? "Redirecting..." : `Pay ${formatPrice(order.totalPrice)} now`}
          </button>
          {payError && <p className="w-full text-sm text-red-600">{payError}</p>}
        </div>
      )}

      {/* Progress */}
      {order.paymentStatus === "paid" && order.status !== "cancelled" && (
        <ol className="mt-6 grid grid-cols-4 gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center text-xs sm:text-sm">
          {STEPS.map(([key, label], i) => {
            // A paid order is at least "processing"
            const done = i <= Math.max(stepIndex, 1);
            return (
              <li key={key} className="flex flex-col items-center gap-2">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                    done ? "bg-hp text-white" : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className={done ? "font-semibold" : "text-slate-500"}>{label}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_300px]">
        {/* Items */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="font-bold">Items</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {order.items.map((item) => (
              <li key={item.product} className="flex gap-3 py-3">
                <img
                  src={item.image || FALLBACK}
                  alt=""
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }}
                  className="h-16 w-20 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-slate-500">{formatPrice(item.price)} × {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 text-sm sm:p-5">
            <h2 className="font-bold">Delivery address</h2>
            <p className="mt-2 font-medium">{a.fullName}</p>
            <p className="text-slate-600">{a.street}</p>
            <p className="text-slate-600">{a.city}, {a.state}</p>
            <p className="text-slate-600">{a.phone}</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 text-sm sm:p-5">
            <h2 className="font-bold">Payment summary</h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd>{formatPrice(order.itemsPrice)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-600">Delivery</dt><dd>{formatPrice(order.deliveryFee)}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
                <dt className="font-bold">Total</dt><dd className="font-extrabold text-hp">{formatPrice(order.totalPrice)}</dd>
              </div>
            </dl>
            {order.paidAt && <p className="mt-3 text-xs text-slate-500">Paid {formatDate(order.paidAt)}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}