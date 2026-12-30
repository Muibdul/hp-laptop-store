import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import ProductGallery from "../components/ProductGallery";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import { formatPrice, formatStorage } from "../utils/format";
import useCart from "../hooks/useCart";
import usePageTitle from "../hooks/usePageTitle";

function ProductView({ product, related }) {
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { name, series, price, stock, description, images } = product;
  const s = product.specs || {};

  usePageTitle(name);
  
  const outOfStock = stock === 0;
  const lowStock = stock > 0 && stock <= 3;

  const specRows = [
    ["Processor", s.processor],
    ["Memory (RAM)", s.ram && `${s.ram}GB`],
    ["Storage", s.storage && `${formatStorage(s.storage)} ${s.storageType || ""}`.trim()],
    ["Display", s.screenSize && `${s.screenSize}"`],
    ["Graphics", s.gpu],
    ["Operating system", s.os],
    ["Battery", s.battery],
    ["Weight", s.weight],
  ].filter(([, value]) => value);

 const handleAddToCart = () => {
  addItem(product, qty);
};

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <nav className="mb-4 text-sm text-slate-500">
        <Link to="/" className="hover:text-hp">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-hp">Laptops</Link>
        <span className="mx-2">/</span>
        <Link to={`/products?series=${encodeURIComponent(series)}`} className="hover:text-hp">
          {series}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <Reveal>
          <ProductGallery images={images} name={name} />
        </Reveal>

        <Reveal delay={0.1}>
          <span className="inline-block rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
            {series}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight md:text-3xl">{name}</h1>

          <p className="mt-4 text-3xl font-extrabold text-hp">{formatPrice(price)}</p>

          <p
            className={`mt-2 text-sm font-medium ${
              outOfStock ? "text-red-600" : lowStock ? "text-amber-600" : "text-emerald-600"
            }`}
          >
            {outOfStock ? "Out of stock" : lowStock ? `Only ${stock} left in stock` : "In stock"}
          </p>

          <p className="mt-4 leading-relaxed text-slate-600">{description}</p>

          {/* Quantity + add to cart */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-slate-300 bg-white">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={outOfStock || qty <= 1}
                aria-label="Decrease quantity"
                className="h-11 w-11 rounded-l-full text-xl hover:bg-slate-100 disabled:opacity-40"
              >
                −
              </button>
              <span className="w-10 text-center font-semibold">{outOfStock ? 0 : qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(stock, q + 1))}
                disabled={outOfStock || qty >= stock}
                aria-label="Increase quantity"
                className="h-11 w-11 rounded-r-full text-xl hover:bg-slate-100 disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={outOfStock}
              className="flex-1 rounded-full bg-hp px-8 py-3 font-semibold text-white shadow-lg shadow-hp/30 transition hover:scale-[1.02] hover:bg-hp-dark disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none sm:flex-none"
            >
              {outOfStock ? "Out of stock" : "Add to cart"}
            </button>
          </div>

          <ul className="mt-6 space-y-2 text-sm text-slate-600">
            <li>🔒 Secure payment with Paystack</li>
            <li>🚚 Delivery across Nigeria</li>
            <li>📦 Track your order from your account</li>
          </ul>
        </Reveal>
      </div>

      {/* Specs */}
      <Reveal className="mt-12">
        <h2 className="text-xl font-bold">Specifications</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <tbody>
              {specRows.map(([label, value], i) => (
                <tr key={label} className={i % 2 ? "bg-slate-50" : ""}>
                  <th className="w-1/3 px-4 py-3 text-left font-medium text-slate-500">{label}</th>
                  <td className="px-4 py-3 font-medium">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-12">
          <Reveal>
            <h2 className="text-xl font-bold">You may also like</h2>
          </Reveal>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <Reveal key={p._id} delay={i * 0.08} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetails() {
  const { slug } = useParams();

  // Each result remembers which slug it belongs to; a mismatch means "loading"
  const [result, setResult] = useState({ slug: null, product: null, status: 0 });
  const loading = result.slug !== slug;
  const product = loading ? null : result.product;

  useEffect(() => {
    const controller = new AbortController();

    api
      .get(`/products/${slug}`, { signal: controller.signal })
      .then((res) => setResult({ slug, product: res.data, status: 200 }))
      .catch((err) => {
        if (err.name === "CanceledError") return;
        setResult({ slug, product: null, status: err.response?.status || 0 });
      });

    return () => controller.abort();
  }, [slug]);

  // More laptops from the same series
  const series = product?.series;
  const [relatedResult, setRelatedResult] = useState({ series: null, items: [] });

  useEffect(() => {
    if (!series) return;
    const controller = new AbortController();

    api
      .get(`/products?series=${encodeURIComponent(series)}&limit=5`, { signal: controller.signal })
      .then((res) => setRelatedResult({ series, items: res.data.products }))
      .catch(() => {});

    return () => controller.abort();
  }, [series]);

  const related =
    product && relatedResult.series === series
      ? relatedResult.items.filter((p) => p._id !== product._id).slice(0, 4)
      : [];

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 lg:grid-cols-2">
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-slate-200" />
        <div className="space-y-4">
          <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-1/3 animate-pulse rounded bg-slate-200" />
          <div className="h-24 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (!product) {
    const notFound = result.status === 404;
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold">
          {notFound ? "Laptop not found" : "Could not load this laptop"}
        </h1>
        <p className="mt-2 text-slate-600">
          {notFound ? "It may have been removed or the link is wrong." : "Please check your connection and try again."}
        </p>
        <Link to="/products" className="mt-6 inline-block text-hp hover:underline">
          Browse all laptops
        </Link>
      </div>
    );
  }

  return <ProductView key={product._id} product={product} related={related} />;
}