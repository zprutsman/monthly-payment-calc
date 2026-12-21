import { describe, expect, it } from "vitest";
import { calculateMortgage, monthlyPrincipalAndInterest } from "./mortgage";

describe("monthlyPrincipalAndInterest", () => {
  it("matches the standard amortization formula", () => {
    // $400k at 4.375% for 30 years -> $1,997.14
    expect(monthlyPrincipalAndInterest(400000, 4.375, 30)).toBeCloseTo(1997.14, 2);
  });

  it("handles a 0% rate without NaN", () => {
    expect(monthlyPrincipalAndInterest(360000, 0, 30)).toBe(1000);
  });

  it("returns 0 when nothing is borrowed", () => {
    expect(monthlyPrincipalAndInterest(0, 7, 30)).toBe(0);
  });
});

describe("calculateMortgage", () => {
  // The example from the design mockup.
  const m = calculateMortgage({
    price: 500000,
    downPaymentPct: 20,
    ratePct: 4.375,
    years: 30,
    yearlyTax: 5000,
    yearlyInsurance: 1000,
  });

  it("breaks down the first payment", () => {
    expect(m.downPayment).toBe(100000);
    expect(m.loanAmount).toBe(400000);
    expect(Math.round(m.principal)).toBe(539);
    expect(Math.round(m.interest)).toBe(1458);
    expect(Math.round(m.insurance)).toBe(83);
    expect(Math.round(m.tax)).toBe(417);
    expect(Math.round(m.total)).toBe(2497);
  });

  it("computes exact lifetime interest", () => {
    expect(m.totalInterest).toBeCloseTo(1997.14 * 360 - 400000, -1);
  });

  it("treats a 100% down payment as no loan", () => {
    const cash = calculateMortgage({
      price: 300000,
      downPaymentPct: 100,
      ratePct: 7,
      years: 30,
      yearlyTax: 1200,
      yearlyInsurance: 0,
    });
    expect(cash.loanPayment).toBe(0);
    expect(cash.totalInterest).toBe(0);
    expect(cash.total).toBe(100);
  });
});
