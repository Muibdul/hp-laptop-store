import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { formatPrice } from "../utils/format";

export default function HeroShowcase({ products }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (products.length < 2) return;
    const id = setInterval(() => setIndex((i) => i + 1), 4500);
    return () => clearInterval(id);
  }, [products.length]);

  if (!products.length) {
    return <div className="hidden h-80 animate-pulse rounded-3xl bg-white/5 md:block" />;
  }

  const current = index % products.length;
  const p = products[current];

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute inset-4 rounded-full bg-hp/25 blur-3xl" />

      <AnimatePresence mode="wait">
        <motion.div
          key={p._id}
          initial={{ opacity: 0, x: 60, rotate: 3 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          exit={{ opacity: 0, x: -60, rotate: -3 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative"
        >
          <Link to={`/products/${p.slug}`} className="block">
            <img
              src={p.images?.[0]}
              alt={p.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/placeholder-laptop.svg";
              }}
              className="animate-float mx-auto h-64 w-full object-contain drop-shadow-2xl md:h-72"
            />
            <div className="mt-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-hp">{p.series}</p>
              <p className="mt-1 font-semibold">{p.name}</p>
              <p className="mt-1 text-lg font-bold text-hp">{formatPrice(p.price)}</p>
            </div>
          </Link>
        </motion.div>
      </AnimatePresence>

      <div className="relative mt-4 flex justify-center gap-2">
        {products.map((item, i) => (
          <button
            key={item._id}
            onClick={() => setIndex(i)}
            aria-label={`Show ${item.name}`}
            className={`h-2 rounded-full transition-all ${
              i === current ? "w-6 bg-hp" : "w-2 bg-white/30 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}