import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import HeroShowcase from "../components/HeroShowcase";
import Reveal from "../components/Reveal";
import ErrorBoundary from "../components/ErrorBoundary";
import usePageTitle from "../hooks/usePageTitle";


// Three.js is big, so it loads in a separate chunk, only on this page
const ScrollLaptop = lazy(() => import("../components/ScrollLaptop"));

const CATEGORIES = [
  { label: "Everyday (Pavilion)", series: "Pavilion" },
  { label: "Business (EliteBook)", series: "EliteBook" },
  { label: "Gaming (Victus, Omen)", series: "Victus,Omen" },
  { label: "Premium (Spectre)", series: "Spectre" },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  
  usePageTitle();

  useEffect(() => {
    api
      .get("/products/featured")
      .then((res) => setFeatured(res.data))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-hp/30 blur-3xl animate-float" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl animate-float-slow" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-4 inline-block rounded-full border border-hp/40 bg-hp/10 px-4 py-1 text-sm font-medium text-hp"
            >
              New season. New power.
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl font-extrabold leading-tight md:text-6xl"
            >
              Genuine HP laptops for work, school and{" "}
              <span className="bg-gradient-to-r from-hp to-cyan-300 bg-clip-text text-transparent">
                play
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-5 max-w-xl text-lg text-slate-300"
            >
              Browse Pavilion, EliteBook, Victus, Omen and more, with secure payment and delivery across Nigeria.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link
                to="/products"
                className="rounded-full bg-hp px-7 py-3 font-semibold shadow-lg shadow-hp/30 transition hover:scale-105 hover:bg-hp-dark"
              >
                Shop laptops
              </Link>
              <Link
                to="/products?series=Victus,Omen"
                className="rounded-full border border-white/25 px-7 py-3 font-semibold transition hover:bg-white/10"
              >
                Gaming range
              </Link>
            </motion.div>
          </div>

          <HeroShowcase products={featured} />
        </div>
      </section>

      {/* 3D scroll laptop */}
      <ErrorBoundary fallback={null}>
        <Suspense fallback={<div className="h-[60vh] bg-ink" />}>
          <ScrollLaptop />
        </Suspense>
      </ErrorBoundary>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <Reveal>
          <h2 className="text-2xl font-bold">Shop by category</h2>
        </Reveal>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.08} className="h-full">
              <Link
                to={`/products?series=${encodeURIComponent(c.series)}`}
                className="block h-full rounded-xl border border-slate-200 bg-white p-4 text-center text-sm font-medium shadow-sm transition duration-300 hover:-translate-y-1 hover:border-hp hover:shadow-lg"
              >
                {c.label}
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-10">
        <Reveal>
          <h2 className="text-2xl font-bold">Featured laptops</h2>
        </Reveal>
        {loading ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p._id} delay={(i % 4) * 0.08} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}