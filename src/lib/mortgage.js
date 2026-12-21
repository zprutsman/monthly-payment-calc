/**
 * Monthly principal + interest payment for a fixed-rate loan.
 * Handles a 0% rate (straight division) instead of returning NaN.
 */
export function monthlyPrincipalAndInterest(loanAmount, annualRatePct, years) {
  const months = years * 12;
  if (loanAmount <= 0 || months <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return loanAmount / months;
  return (loanAmount * r) / (1 - (1 + r) ** -months);
}

/**
 * Breakdown of the FIRST monthly payment, plus lifetime interest.
 * All money inputs are dollars; percentages are whole numbers (20 = 20%).
 */
export function calculateMortgage({
  price,
  downPaymentPct,
  ratePct,
  years,
  yearlyTax,
  yearlyInsurance,
}) {
  const downPayment = price * (downPaymentPct / 100);
  const loanAmount = Math.max(0, price - downPayment);
  const loanPayment = monthlyPrincipalAndInterest(loanAmount, ratePct, years);
  const interest = loanAmount * (ratePct / 100 / 12);
  const principal = loanPayment - interest;
  const tax = yearlyTax / 12;
  const insurance = yearlyInsurance / 12;

  return {
    downPayment,
    loanAmount,
    loanPayment,
    principal,
    interest,
    tax,
    insurance,
    total: loanPayment + tax + insurance,
    totalInterest: Math.max(0, loanPayment * years * 12 - loanAmount),
  };
}
