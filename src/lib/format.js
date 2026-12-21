const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatCurrency = (value) =>
  Number.isFinite(value) ? currency.format(Math.round(value)) : "—";

export const formatNumber = (value, decimals = 0) =>
  Number.isFinite(value)
    ? value.toLocaleString("en-US", { maximumFractionDigits: decimals })
    : "";

/** "2026-12-17" -> "Dec 17, 2026" (parsed as a local date, no timezone shift). */
export const formatDate = (isoDate) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
