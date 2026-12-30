import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import useCart from "../hooks/useCart";
import { formatPrice } from "../utils/format";

const FALLBACK = "/placeholder-laptop.svg";

export default function CartDrawer() {
  const { items, count, subtotal, isOpen, closeCart, setQty, removeItem } = useCart();

  // While open: Escape closes it, and the page behind it can't scroll
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
          className="fixed inset-0 z-50 bg-black/50"
        />
      )}

      {isOpen && (
        <motion.aside
          key="panel"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-bold">Your cart ({count})</h2>
            <button
              onClick={closeCart}
              aria-label="Close cart"
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
            >
              ✕
            </button>
          </div>

          {/* Items */}
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <p className="text-5xl">🛒</p>
              <p className="mt-3 font-semibold">Your cart is empty</p>
              <p className="mt-1 text-sm text-slate-500">Find a laptop you love and add it here.</p>
              <Link
                to="/products"
                onClick={closeCart}
                className="mt-5 rounded-full bg-hp px-6 py-2.5 text-sm font-semibold text-white hover:bg-hp-dark"
              >
                Browse laptops
              </Link>
            </div>
          ) : (
            <>
              <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.li
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="flex gap-3 rounded-xl border border-slate-200 p-3"
                    >
                      <Link
                        to={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-50"
                      >
                        <img
                          src={item.image || FALLBACK}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK;
                          }}
                          className="h-full w-full object-contain p-1"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-semibold hover:text-hp"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-sm text-slate-500">{formatPrice(item.price)}</p>

                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-slate-300">
                            <button
                              onClick={() => setQty(item.productId, item.qty - 1)}
                              disabled={item.qty <= 1}
                              aria-label="Decrease quantity"
                              className="h-8 w-8 rounded-l-full hover:bg-slate-100 disabled:opacity-40"
                            >
                              −
                            </button>
                            <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
                            <button
                              onClick={() => setQty(item.productId, item.qty + 1)}
                              disabled={item.qty >= item.stock}
                              aria-label="Increase quantity"
                              title={item.qty >= item.stock ? "Maximum available" : undefined}
                              className="h-8 w-8 rounded-r-full hover:bg-slate-100 disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="text-sm font-bold">{formatPrice(item.price * item.qty)}</p>
                            <button
                              onClick={() => removeItem(item.productId)}
                              className="text-xs text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>

              {/* Footer */}
              <div className="border-t border-slate-200 px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="text-xl font-extrabold">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Delivery fee is calculated at checkout.</p>

                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="mt-4 block rounded-full bg-hp py-3 text-center font-semibold text-white shadow-lg shadow-hp/30 transition hover:bg-hp-dark"
                >
                  Checkout
                </Link>
                <button
                  onClick={closeCart}
                  className="mt-2 w-full rounded-full py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Continue shopping
                </button>
              </div>
            </>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}