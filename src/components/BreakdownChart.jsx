import { formatCurrency } from "../lib/format";

const Brace = () => (
  <svg className="mc-brace" viewBox="0 0 24 160" preserveAspectRatio="none" aria-hidden="true">
    <path
      d="M2 2 C10 2 12 6 12 14 L12 66 C12 74 16 80 22 80 C16 80 12 86 12 94 L12 146 C12 154 10 158 2 158"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

/**
 * Horizontal bars for each part of the first payment. The largest part fills
 * the row; the rest scale relative to it on top of a minimum width that keeps
 * the label and amount readable (see .mc-bar in styles.css).
 */
export default function BreakdownChart({ parts }) {
  const visible = parts.filter((p) => p.value > 0);
  const max = Math.max(...visible.map((p) => p.value), 1);

  return (
    <>
      <Brace />
      <ul className="mc-bars" aria-label="Monthly payment breakdown">
        {visible.map(({ key, label, value }) => (
          <li
            key={key}
            className={`mc-bar mc-bar--${key}`}
            style={{ "--ratio": value / max }}
          >
            <span className="mc-bar-label">{label}</span>
            <span className="mc-bar-value">{formatCurrency(value)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
