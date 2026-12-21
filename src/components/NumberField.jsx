import { useState } from "react";
import { formatNumber } from "../lib/format";

const Chevron = ({ up }) => (
  <svg viewBox="0 0 10 6" aria-hidden="true">
    <path d={up ? "M0 6 L5 0 L10 6 Z" : "M0 0 L5 6 L10 0 Z"} fill="currentColor" />
  </svg>
);

// Size the input to its text so a suffix like "%" sits right after the number.
// 1ch = width of a digit; "," and "." are much narrower.
const inputWidth = (text) => {
  const digits = text.replace(/[,.]/g, "").length;
  const punctuation = text.length - digits;
  return `calc(${Math.max(digits, 1)}ch + ${punctuation * 0.35}ch + 8px)`;
};

/**
 * Text input that shows a formatted number ("500,000") when idle, accepts
 * free typing while focused, and has stepper buttons + arrow-key support.
 */
export default function NumberField({
  id,
  name,
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
  decimals = 0,
  prefix,
  suffix,
  className = "",
}) {
  const [draft, setDraft] = useState(null); // raw text while the user is typing
  const text = draft ?? formatNumber(value, decimals);

  const clamp = (n) => Math.min(max, Math.max(min, n));
  const round = (n) => Number(n.toFixed(decimals));
  const stepBy = (dir) => onChange(clamp(round(value + dir * step)));

  const handleChange = (e) => {
    const raw = e.target.value.replace(decimals ? /[^\d.]/g : /\D/g, "");
    setDraft(raw);
    const n = parseFloat(raw);
    onChange(Number.isFinite(n) ? Math.min(max, n) : 0);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      setDraft(null);
      stepBy(e.key === "ArrowUp" ? 1 : -1);
    }
  };

  const handleBlur = () => {
    setDraft(null);
    onChange(clamp(round(value)));
  };

  return (
    <div className={`mc-field ${className}`}>
      {prefix && <span className="mc-field-affix">{prefix}</span>}
      <input
        id={id}
        type="text"
        inputMode={decimals ? "decimal" : "numeric"}
        autoComplete="off"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        style={{ width: inputWidth(text) }}
      />
      {suffix && <span className="mc-field-affix">{suffix}</span>}
      <span className="mc-field-spacer" />
      <span className="mc-stepper">
        <button type="button" tabIndex={-1} aria-label={`Increase ${name}`} onClick={() => stepBy(1)}>
          <Chevron up />
        </button>
        <button type="button" tabIndex={-1} aria-label={`Decrease ${name}`} onClick={() => stepBy(-1)}>
          <Chevron />
        </button>
      </span>
    </div>
  );
}
