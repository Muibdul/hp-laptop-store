import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import api from "../api/axios";
import useCart from "../hooks/useCart";
import { formatPrice, orderNumber } from "../utils/format";
import { getErrorMessage } from "../utils/errors";
import { startPayment } from "../utils/payment";

export default function CheckoutVerify() {
  const [params] = useSearchParams();
  const reference = params.get("reference") || params.get("trxref");
  const { clearCart } = useCart();

  const [result, setResult] = useState({ reference: null, data: null, error: "" });
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");

  const loading = Boolean(reference) && result.reference !== reference;

  useEffect(() => {
    if (!reference) return;
    let cancelled = false;

    api
      .get(`/orders/verify/${encodeURIComponent(reference)}`)
      .then((res) => {
        if (cancelled) return;
        if (res.data.paid) clearCart();
        setResult({ reference, data: res.data, error: "" });
      })
      .catch((err) => {
        if (cancelled) return;
        setResult({ reference, data: null, error: getErrorMessage(err) });
      });

    return () => {
      cancelled = true;
    };
  }, [reference, clearCart]);

  const retry = async (orderId) => {
    setRetrying(true);
    setRetryError("");
    try {
      await startPayment(orderId);
    } catch (err) {
      setRetryError(getErrorMessage(err));
      setRetrying(false);
    }
  };

  const shell = "mx-auto max-w-lg px-4 py-16 text-center";

  if (!reference) {
    return (
      <div className={shell}>
        <h1 className="text-2xl font-extrabold">No payment found</h1>
        <p className="mt-2 text-slate-600">We couldn't find a payment reference in this link.</p>
        <Link to="/orders" className="mt-6 inline-block text-hp hover:underline">View my orders</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={shell}>
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-hp" />
        <h1 className="mt-6 text-xl font-bold">Confirming your payment...</h1>
        <p className="mt-1 text-sm text-slate-500">Please don't close this page.</p>
      </div>
    );
  }

  if (result.error) {
    return (
      <div className={shell}>
        <h1 className="text-2xl font-extrabold">We couldn't confirm your payment</h1>
        <p className="mt-2 text-slate-600">{result.error}</p>
        <p className="mt-1 text-sm text-slate-500">
          If money left your account, don't worry. Check your orders in a few minutes.
        </p>
        <Link to="/orders" className="mt-6 inline-block rounded-full bg-hp px-6 py-2.5 font-semibold text-white hover:bg-hp-dark">
          View my orders
        </Link>
      </div>
    );
  }

  const { data } = result;
  const order = data.order;

  if (data.paid) {
    return (
      <div className={shell}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 15 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-4xl text-white"
        >
          ✓
        </motion.div>
        <h1 className="mt-6 text-3xl font-extrabold">Payment successful!</h1>
        <p className="mt-2 text-slate-600">
          Thank you for your order. We'll start processing it right away.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Order</span>
            <span className="font-semibold">{orderNumber(order._id)}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-slate-500">Items</span>
            <span className="font-semibold">{order.items.reduce((n, i) => n + i.quantity, 0)}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-slate-500">Delivering to</span>
            <span className="font-semibold">{order.shippingAddress.city}, {order.shippingAddress.state}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-base">
            <span className="font-bold">Total paid</span>
            <span className="font-extrabold text-hp">{formatPrice(order.totalPrice)}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={`/orders/${order._id}`} className="rounded-full bg-hp px-6 py-2.5 font-semibold text-white hover:bg-hp-dark">
            View order
          </Link>
          <Link to="/products" className="rounded-full border border-slate-300 px-6 py-2.5 font-semibold hover:bg-slate-100">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  // Not paid (cancelled, abandoned, failed or still pending)
  return (
    <div className={shell}>
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-4xl">⚠️</div>
      <h1 className="mt-6 text-2xl font-extrabold">Payment not completed</h1>
      <p className="mt-2 text-slate-600">
        {data.status === "amount_mismatch"
          ? "The amount paid didn't match your order, so we couldn't confirm it. Please contact support."
          : "We haven't received your payment. Your cart is still saved, so you can try again."}
      </p>

      {retryError && <p className="mt-3 text-sm text-red-600">{retryError}</p>}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {data.status !== "amount_mismatch" && (
          <button
            onClick={() => retry(order._id)}
            disabled={retrying}
            className="rounded-full bg-hp px-6 py-2.5 font-semibold text-white hover:bg-hp-dark disabled:opacity-60"
          >
            {retrying ? "Redirecting..." : "Try payment again"}
          </button>
        )}
        <Link to="/orders" className="rounded-full border border-slate-300 px-6 py-2.5 font-semibold hover:bg-slate-100">
          My orders
        </Link>
      </div>
    </div>
  );
}