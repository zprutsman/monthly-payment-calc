import { useId, useState } from "react";
import NumberField from "./components/NumberField";
import Slider from "./components/Slider";
import PaymentSummary from "./components/PaymentSummary";
import BreakdownChart from "./components/BreakdownChart";
import { calculateMortgage } from "./lib/mortgage";
import { formatCurrency, formatDate } from "./lib/format";
import marketRates from "./rates.json";

// Estimates used until the visitor types their own tax / insurance amounts.
const TAX_RATE = 0.011;
const INSURANCE_RATE = 0.005;
const TERMS = [30, 20, 15, 10];

/** Freddie Mac publishes 30- and 15-year averages; use the closer one. */
const benchmarkYears = (years) => (years <= 15 ? 15 : 30);
const marketRateFor = (rates, years) =>
  benchmarkYears(years) === 15 ? rates.rate15 : rates.rate30;

/**
 * @param rates        Weekly market rates (defaults to the auto-updated rates.json).
 * @param rateOverride Fixed default rate from the embed's data-rate attribute.
 */
export default function App({ rates = marketRates, rateOverride }) {
  const id = useId();
  const [price, setPrice] = useState(400000);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [years, setYears] = useState(30);
  // null = not edited by the visitor yet, so fall back to the default/estimate.
  const [customRate, setCustomRate] = useState(null);
  const [customTax, setCustomTax] = useState(null);
  const [customInsurance, setCustomInsurance] = useState(null);

  const ratePct = customRate ?? rateOverride ?? marketRateFor(rates, years);
  const yearlyTax = customTax ?? Math.round(price * TAX_RATE);
  const yearlyInsurance = customInsurance ?? Math.round(price * INSURANCE_RATE);

  const m = calculateMortgage({
    price,
    downPaymentPct,
    ratePct,
    years,
    yearlyTax,
    yearlyInsurance,
  });

  return (
    <div className="mc">
      <div className="mc-layout">
        <div className="mc-inputs">
          <div className="mc-panel">
            <label className="mc-panel-label" htmlFor={`${id}-price`}>
              Listing Price $
            </label>
            <NumberField
              id={`${id}-price`}
              name="listing price"
              prefix="$"
              value={price}
              onChange={setPrice}
              max={100_000_000}
              step={5000}
            />
            <Slider
              label="Listing price"
              value={price}
              onChange={setPrice}
              min={50000}
              max={5000000}
              step={5000}
            />
          </div>

          <div className="mc-panel">
            <label className="mc-panel-label" htmlFor={`${id}-down`}>
              Down Payment % *
            </label>
            <div className="mc-panel-row">
              <NumberField
                id={`${id}-down`}
                name="down payment"
                className="mc-field--compact"
                suffix="%"
                value={downPaymentPct}
                onChange={setDownPaymentPct}
                max={100}
              />
              <span className="mc-down-amount">({formatCurrency(m.downPayment)})</span>
            </div>
            <Slider
              label="Down payment percent"
              value={downPaymentPct}
              onChange={setDownPaymentPct}
              min={0}
              max={50}
              step={1}
            />
          </div>

          <div className="mc-panel">
            <label className="mc-panel-label" htmlFor={`${id}-rate`}>
              Interest Rate %
            </label>
            <NumberField
              id={`${id}-rate`}
              name="interest rate"
              suffix="%"
              value={ratePct}
              onChange={setCustomRate}
              max={20}
              step={0.125}
              decimals={3}
            />
            <Slider
              label="Interest rate"
              value={ratePct}
              onChange={setCustomRate}
              min={2}
              max={12}
              step={0.125}
            />
          </div>
        </div>

        <div className="mc-costs">
          <div className="mc-cost">
            <label htmlFor={`${id}-term`}>Mortgage Term</label>
            <select
              id={`${id}-term`}
              className="mc-select"
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
            >
              {TERMS.map((t) => (
                <option key={t} value={t}>
                  {t} years
                </option>
              ))}
            </select>
          </div>
          <div className="mc-cost">
            <label htmlFor={`${id}-insurance`}>Yearly Insurance</label>
            <NumberField
              id={`${id}-insurance`}
              name="yearly insurance"
              className="mc-field--cost"
              prefix="$"
              value={yearlyInsurance}
              onChange={setCustomInsurance}
              step={100}
            />
          </div>
          <div className="mc-cost">
            <label htmlFor={`${id}-tax`}>Yearly Property Taxes</label>
            <NumberField
              id={`${id}-tax`}
              name="yearly property taxes"
              className="mc-field--cost"
              prefix="$"
              value={yearlyTax}
              onChange={setCustomTax}
              step={100}
            />
          </div>
        </div>

        <p className="mc-intro">
          This is a breakdown of your first monthly payment. Future payments will
          change over time. Connect with your agent for more information on
          amortization details.
        </p>

        <div className="mc-results">
          <PaymentSummary total={m.total} totalInterest={m.totalInterest} />
          <BreakdownChart
            parts={[
              { key: "principal", label: "Principal", value: m.principal },
              { key: "interest", label: "Interest", value: m.interest },
              { key: "insurance", label: "Insurance", value: m.insurance },
              { key: "tax", label: "Tax", value: m.tax },
            ]}
          />
        </div>

        <p className="mc-footnote">
          * Down payments under 20% usually require private mortgage insurance
          (PMI). PMI and HOA fees are not included.
          {rateOverride === undefined && (
            <>
              {" "}
              The default interest rate is the Freddie Mac national average for a{" "}
              {benchmarkYears(years)}-year fixed mortgage, week of{" "}
              {formatDate(rates.asOf)}.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
