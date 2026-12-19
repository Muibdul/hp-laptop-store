export const formatPrice = (n) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(n);

export const formatStorage = (gb) => (gb >= 1024 ? `${gb / 1024}TB` : `${gb}GB`);