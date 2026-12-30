import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";
import { Field } from "../components/AuthCard";
import { formatPrice } from "../utils/format";
import { getErrorMessage } from "../utils/errors";
import { startPayment } from "../utils/payment";
import usePageTitle from "../hooks/usePageTitle"

const FALLBACK = "/placeholder-laptop.svg";

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal } = useCart();

  usePageTitle("Checkout");

  const [states, setStates] = useState([]);
  const [stateName, setStateName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/shipping")
      .then((res) => setStates(res.data))
      .catch(() => setError("Could not load delivery locations. Please refresh the page."));
  }, []);

  const fee = states.find((s) => s.name === stateName)?.fee ?? null;
  const total = subtotal + (fee ?? 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-5xl">🛒</p>
        <h1 className="mt-3 text-2xl font-extrabold">Your cart is empty</h1>
        <p className="mt-1 text-slate-600">Add a laptop before checking out.</p>
        <Link to="/products" className="mt-6 inline-block rounded-full bg-hp px-6 py-2.5 font-semibold text-white hover:bg-hp-dark">
          Browse laptops
        </Link>
      </div>
    );
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    setSubmitting(true);
    setError("");
    try {
      // We send only product IDs and quantities. The server looks up the prices.
      const { data: order } = await api.post("/orders", {
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        shippingAddress: {
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          street: form.get("street"),
          city: form.get("city"),
          state: stateName,
        },
      });
      await startPayment(order._id); // leaves the site for Paystack
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Checkout</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Delivery form */}
        <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold">Delivery details</h2>

          <Field label="Full name" id="fullName" required defaultValue={user.name} autoComplete="name" />
          <Field
            label="Phone number"
            id="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="08012345678"
            pattern="^(\+234|0)\d{10}$"
            title="Enter a Nigerian number like 08012345678 or +2348012345678"
          />
          <Field label="Street address" id="street" required autoComplete="street-address" placeholder="House number and street" />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City / Town" id="city" required autoComplete="address-level2" />
            <div>
              <label htmlFor="state" className="mb-1 block text-sm font-medium text-slate-700">State</label>
              <select
                id="state"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-hp focus:outline-none focus:ring-2 focus:ring-hp/20"
              >
                <option value="">Select a state</option>
                {states.map((s) => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            disabled={submitting || fee === null}
            className="w-full rounded-full bg-hp py-3.5 font-semibold text-white shadow-lg shadow-hp/30 transition hover:bg-hp-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Redirecting to Paystack..." : fee === null ? "Choose a state to continue" : `Pay ${formatPrice(total)}`}
          </button>
          <p className="text-center text-xs text-slate-500">
            🔒 You'll pay securely on Paystack. We never see your card details.
          </p>
        </form>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Order summary</h2>

          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-3">
                <img
                  src={item.image || FALLBACK}
                  alt=""
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }}
                  className="h-14 w-16 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-slate-500">Qty {item.qty}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(item.price * item.qty)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Delivery</dt>
              <dd className="font-medium">{fee === null ? "Select a state" : formatPrice(fee)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
              <dt className="font-bold">Total</dt>
              <dd className="font-extrabold text-hp">{formatPrice(total)}</dd>
            </div>
          </dl>

          <button onClick={() => window.history.back()} className="mt-4 text-sm text-slate-500 hover:text-hp">
            ← Back
          </button>
        </aside>
      </div>
    </div>
  );
}