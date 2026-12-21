export default function Slider({ label, value, onChange, min, max, step }) {
  const clamped = Math.min(max, Math.max(min, value));
  const fill = ((clamped - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      className="mc-slider"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={clamped}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ "--fill": `${fill}%` }}
    />
  );
}
