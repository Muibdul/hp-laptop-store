import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

const CATEGORIES = [
  { label: "Everyday (Pavilion)", series: "Pavilion" },
  { label: "Business (EliteBook)", series: "EliteBook" },
  { label: "Gaming (Victus, Omen)", series: "Victus,Omen" },
  { label: "Premium (Spectre)", series: "Spectre" },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/products/featured")
      .then((res) => setFeatured(res.data))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <h1 className="max-w-2xl text-3xl font-bold leading-tight md:text-5xl">
            Genuine HP laptops for work, school and play
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            Browse Pavilion, EliteBook, Victus, Omen and more, with secure payment and delivery across Nigeria.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-block rounded-md bg-blue-600 px-6 py-3 font-medium hover:bg-blue-500"
          >
            Shop laptops
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="text-xl font-bold">Shop by category</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.label}
              to={`/products?series=${encodeURIComponent(c.series)}`}
              className="rounded-xl border border-slate-200 bg-white p-4 text-center text-sm font-medium shadow-sm transition hover:border-blue-400 hover:shadow"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10">
        <h2 className="text-xl font-bold">Featured laptops</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading...</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}