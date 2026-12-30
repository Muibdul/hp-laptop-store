import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ImageSlider from "./ImageSlider";
import useCart from "../hooks/useCart";
import { formatPrice, formatStorage } from "../utils/format";

export default function ProductCard({ product }) {
  const { name, slug, series, price, stock, images, specs } = product;
  const { items, addItem } = useCart();

  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef(null);

  // Clear the "Added" timer if the card disappears
  useEffect(() => () => clearTimeout(timer.current), []);

  const inCart = items.find((i) => i.productId === product._id)?.qty || 0;
  const outOfStock = stock === 0;
  const atMax = !outOfStock && inCart >= stock;

  const handleAdd = () => {
    addItem(product, 1, { open: false });
    setJustAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 1500);
  };

  let label = "Add to cart";
  if (outOfStock) label = "Out of stock";
  else if (atMax) label = "Max in cart";
  else if (justAdded) label = "Added ✓";

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/products/${slug}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <ImageSlider
          images={images}
          alt={name}
          className="transition duration-300 group-hover:scale-105"
          imgClassName="object-contain bg-white p-4"
        />
        <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-xs font-medium text-white">
          {series}
        </span>
        {outOfStock && (
          <span className="absolute right-2 top-2 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium text-white">
            Out of stock
          </span>
        )}
        {stock > 0 && stock <= 3 && (
          <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-medium text-white">
            Only {stock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={`/products/${slug}`}>
          <h3 className="line-clamp-2 font-semibold text-slate-900 hover:text-hp">{name}</h3>
        </Link>
        <p className="mt-1 text-xs text-slate-500">
          {specs.ram}GB RAM · {formatStorage(specs.storage)} {specs.storageType} · {specs.screenSize}"
        </p>

        <p className="mt-auto pt-3 text-lg font-bold text-hp">{formatPrice(price)}</p>

        <button
          onClick={handleAdd}
          disabled={outOfStock || atMax}
          className={`mt-3 w-full rounded-full py-2.5 text-sm font-semibold transition active:scale-95 ${
            justAdded
              ? "bg-emerald-500 text-white"
              : "bg-hp text-white hover:bg-hp-dark disabled:cursor-not-allowed disabled:bg-slate-300"
          }`}
        >
          {label}
        </button>
      </div>
    </div>
  );
}