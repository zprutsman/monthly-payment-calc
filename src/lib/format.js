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
