const PAYMENT = {
  pending: ["Awaiting payment", "bg-amber-100 text-amber-700"],
  paid: ["Paid", "bg-emerald-100 text-emerald-700"],
  failed: ["Payment failed", "bg-red-100 text-red-700"],
};

const ORDER = {
  pending: ["Pending", "bg-amber-100 text-amber-700"],
  processing: ["Processing", "bg-blue-100 text-blue-700"],
  shipped: ["Shipped", "bg-indigo-100 text-indigo-700"],
  delivered: ["Delivered", "bg-emerald-100 text-emerald-700"],
  cancelled: ["Cancelled", "bg-red-100 text-red-700"],
};

export default function StatusBadge({ kind = "order", value }) {
  const [label, style] = (kind === "payment" ? PAYMENT : ORDER)[value] || [value, "bg-slate-100 text-slate-700"];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>{label}</span>;
}