import { formatCurrency } from "../lib/format";

export default function PaymentSummary({ total, totalInterest }) {
  return (
    <div className="mc-summary">
      <h2 className="mc-summary-title">Monthly Payment</h2>
      <p className="mc-summary-amount" aria-live="polite">
        {formatCurrency(total)}
      </p>
      <p className="mc-summary-interest">
        Total Interest paid: <strong>{formatCurrency(totalInterest)}</strong>
      </p>
    </div>
  );
}
