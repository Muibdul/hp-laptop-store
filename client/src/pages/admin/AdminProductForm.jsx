import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import { Field } from "../../components/AuthCard";
import { SERIES } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";

const FALLBACK = "/placeholder-laptop.svg";
const MAX_IMAGES = 10;
const MAX_MB = 5;

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-hp focus:outline-none focus:ring-2 focus:ring-hp/20";

const toForm = (p) => ({
  name: p?.name ?? "",
  series: p?.series ?? SERIES[0],
  price: p?.price ?? "",
  stock: p?.stock ?? "",
  description: p?.description ?? "",
  featured: p?.featured ?? false,
  images: p?.images ?? [],
  specs: {
    processor: p?.specs?.processor ?? "",
    ram: p?.specs?.ram ?? "",
    storage: p?.specs?.storage ?? "",
    storageType: p?.specs?.storageType ?? "SSD",
    screenSize: p?.specs?.screenSize ?? "",
    gpu: p?.specs?.gpu ?? "Integrated",
    os: p?.specs?.os ?? "Windows 11",
    battery: p?.specs?.battery ?? "",
    weight: p?.specs?.weight ?? "",
  },
});

function ProductForm({ product }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => toForm(product));
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const setSpec = (field, value) => setForm((f) => ({ ...f, specs: { ...f.specs, [field]: value } }));

  /* ---------- images ---------- */

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ""; // lets you pick the same file again later
    if (!files.length) return;

    if (files.length > 6) return setError("Upload up to 6 images at a time");
    if (form.images.length + files.length > MAX_IMAGES) return setError(`A laptop can have at most ${MAX_IMAGES} images`);
    if (files.some((f) => f.size > MAX_MB * 1024 * 1024)) return setError(`Each image must be under ${MAX_MB}MB`);

    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      files.forEach((f) => body.append("images", f));
      const { data } = await api.post("/admin/upload", body);
      setForm((f) => ({ ...f, images: [...f.images, ...data.urls] }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const value = urlInput.trim();
    if (!/^(https:\/\/|\/)/.test(value)) return setError("An image link must start with https:// or /");
    if (form.images.length >= MAX_IMAGES) return setError(`A laptop can have at most ${MAX_IMAGES} images`);
    setForm((f) => ({ ...f, images: [...f.images, value] }));
    setUrlInput("");
    setError("");
  };

  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));

  const moveImage = (i, dir) =>
    setForm((f) => {
      const j = i + dir;
      if (j < 0 || j >= f.images.length) return f;
      const images = [...f.images];
      [images[i], images[j]] = [images[j], images[i]];
      return { ...f, images };
    });

  /* ---------- save ---------- */

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.images.length === 0) return setError("Add at least one image");

    const s = form.specs;
    const payload = {
      name: form.name.trim(),
      series: form.series,
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      featured: form.featured,
      images: form.images,
      specs: {
        processor: s.processor.trim(),
        ram: Number(s.ram),
        storage: Number(s.storage),
        storageType: s.storageType,
        screenSize: Number(s.screenSize),
        gpu: s.gpu.trim() || "Integrated",
        os: s.os.trim() || "Windows 11",
        battery: s.battery.trim(),
        weight: s.weight.trim(),
      },
    };

    setSaving(true);
    setError("");
    try {
      if (product) await api.put(`/products/${product._id}`, payload);
      else await api.post("/products", payload);
      navigate("/admin/products");
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const card = "rounded-2xl border border-slate-200 bg-white p-4 sm:p-5";
  const label = "mb-1 block text-sm font-medium text-slate-700";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/admin/products" className="text-sm text-slate-500 hover:text-hp">← All products</Link>
        {product && (
          <Link to={`/products/${product.slug}`} target="_blank" className="text-sm text-hp hover:underline">
            View on store ↗
          </Link>
        )}
      </div>

      {/* Basics */}
      <section className={card}>
        <h2 className="font-bold">{product ? "Edit laptop" : "New laptop"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Name" id="name" required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="HP EliteBook 840 G10 (Core i7, 16GB, 512GB SSD)" />
          </div>
          <div>
            <label htmlFor="series" className={label}>Series</label>
            <select id="series" value={form.series} onChange={(e) => set("series", e.target.value)} className={inputClass}>
              {SERIES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-2 pb-2.5 text-sm font-medium">
              <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
              Featured on the home page ⭐
            </label>
          </div>
          <Field label="Price (₦)" id="price" type="number" min="0" step="1" required value={form.price} onChange={(e) => set("price", e.target.value)} />
          <Field label="Stock" id="stock" type="number" min="0" step="1" required value={form.stock} onChange={(e) => set("stock", e.target.value)} />
          <div className="sm:col-span-2">
            <label htmlFor="description" className={label}>Description</label>
            <textarea id="description" required rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputClass} />
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className={card}>
        <h2 className="font-bold">Specifications</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Processor" id="processor" required value={form.specs.processor} onChange={(e) => setSpec("processor", e.target.value)} placeholder="Intel Core i7-1355U" />
          </div>
          <Field label="Memory (RAM, GB)" id="ram" type="number" min="1" step="1" required value={form.specs.ram} onChange={(e) => setSpec("ram", e.target.value)} />
          <Field label="Storage (GB, 1TB = 1024)" id="storage" type="number" min="1" step="1" required value={form.specs.storage} onChange={(e) => setSpec("storage", e.target.value)} />
          <div>
            <label htmlFor="storageType" className={label}>Storage type</label>
            <select id="storageType" value={form.specs.storageType} onChange={(e) => setSpec("storageType", e.target.value)} className={inputClass}>
              <option>SSD</option>
              <option>HDD</option>
            </select>
          </div>
          <Field label="Screen size (inches)" id="screenSize" type="number" min="1" step="0.1" required value={form.specs.screenSize} onChange={(e) => setSpec("screenSize", e.target.value)} />
          <Field label="Graphics" id="gpu" value={form.specs.gpu} onChange={(e) => setSpec("gpu", e.target.value)} />
          <Field label="Operating system" id="os" value={form.specs.os} onChange={(e) => setSpec("os", e.target.value)} />
          <Field label="Battery (optional)" id="battery" value={form.specs.battery} onChange={(e) => setSpec("battery", e.target.value)} placeholder="Up to 10 hours" />
          <Field label="Weight (optional)" id="weight" value={form.specs.weight} onChange={(e) => setSpec("weight", e.target.value)} placeholder="1.4 kg" />
        </div>
      </section>

      {/* Images */}
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Images <span className="text-sm font-normal text-slate-500">({form.images.length}/{MAX_IMAGES})</span></h2>
          <label className={`cursor-pointer rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 ${uploading ? "pointer-events-none opacity-60" : ""}`}>
            {uploading ? "Uploading..." : "Upload images"}
            <input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={onFiles} className="hidden" />
          </label>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          JPG, PNG or WebP, up to {MAX_MB}MB each. The <strong>first image is the main one</strong>. With more than one, the store shows them as a slideshow.
        </p>

        {form.images.length > 0 && (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {form.images.map((src, i) => (
              <li key={`${src}-${i}`} className="overflow-hidden rounded-xl border border-slate-200">
                <div className="relative aspect-[4/3] bg-white">
                  <img
                    src={src}
                    alt=""
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }}
                    className="h-full w-full object-contain p-2"
                  />
                  {i === 0 && (
                    <span className="absolute left-2 top-2 rounded-full bg-hp px-2 py-0.5 text-[11px] font-semibold text-white">Main</span>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-2 py-1.5">
                  <div className="flex gap-1">
                    <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} aria-label="Move earlier" className="h-7 w-7 rounded hover:bg-slate-200 disabled:opacity-30">←</button>
                    <button type="button" onClick={() => moveImage(i, 1)} disabled={i === form.images.length - 1} aria-label="Move later" className="h-7 w-7 rounded hover:bg-slate-200 disabled:opacity-30">→</button>
                  </div>
                  <button type="button" onClick={() => removeImage(i)} className="text-xs font-medium text-red-600 hover:underline">Remove</button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Add by link or by a file already in client/public */}
        <div className="mt-4 flex gap-2">
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
            placeholder="Or paste an image link, e.g. /products/elitebook-840-g10.png"
            className={inputClass}
          />
          <button type="button" onClick={addUrl} className="shrink-0 rounded-full border border-slate-300 px-4 text-sm font-medium hover:bg-slate-100">
            Add
          </button>
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="flex gap-3">
        <button
          disabled={saving || uploading}
          className="rounded-full bg-hp px-8 py-3 font-semibold text-white shadow-lg shadow-hp/30 hover:bg-hp-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : product ? "Save changes" : "Create laptop"}
        </button>
        <Link to="/admin/products" className="rounded-full border border-slate-300 px-6 py-3 font-semibold hover:bg-slate-100">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default function AdminProductForm() {
  const { slug } = useParams();
  const editing = Boolean(slug);
  const [result, setResult] = useState({ slug: null, product: null, error: "" });

  useEffect(() => {
    if (!slug) return;
    api
      .get(`/products/${slug}`)
      .then((res) => setResult({ slug, product: res.data, error: "" }))
      .catch((err) => setResult({ slug, product: null, error: getErrorMessage(err, "Laptop not found") }));
  }, [slug]);

  if (editing && result.slug !== slug) {
    return <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />;
  }

  if (editing && !result.product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="font-semibold">{result.error}</p>
        <Link to="/admin/products" className="mt-3 inline-block text-hp hover:underline">Back to products</Link>
      </div>
    );
  }

  return <ProductForm key={result.product?._id || "new"} product={editing ? result.product : null} />;
}