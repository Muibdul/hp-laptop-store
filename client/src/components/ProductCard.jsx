import { Link } from "react-router-dom";
import { formatPrice, formatStorage } from "../utils/format";

export default function ProductCard({ product }) {
  const { name, slug, series, price, stock, images, specs } = product;

  return (
    <Link
      to={`/products/${slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
          src={images?.[0]}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-xs font-medium text-white">
          {series}
        </span>
        {stock === 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium text-white">
            Out of stock
          </span>
        )}
        {stock > 0 && stock <= 3 && (
          <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-medium text-white">
            Only {stock} left
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold text-slate-900">{name}</h3>
        <p className="mt-1 text-xs text-slate-500">
          {specs.ram}GB RAM · {formatStorage(specs.storage)} {specs.storageType} · {specs.screenSize}"
        </p>
        <p className="mt-auto pt-3 text-lg font-bold text-blue-700">{formatPrice(price)}</p>
      </div>
    </Link>
  );
}