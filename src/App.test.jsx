import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

const rates = { rate30: 7, rate15: 6, asOf: "2026-12-17", source: "test" };
const amount = () => screen.getByText(/^\$[\d,]+$/, { selector: ".mc-summary-amount" }).textContent;

afterEach(cleanup);

describe("App", () => {
  it("uses the 30-year market rate by default", () => {
    render(<App rates={rates} />);
    expect(screen.getByLabelText("Interest Rate %").value).toBe("7");
    // $320k loan at 7%: $2,128.97 P&I + $366.67 tax + $166.67 insurance
    expect(amount()).toBe("$2,662");
  });

  it("switches to the 15-year rate for shorter terms until the rate is edited", () => {
    render(<App rates={rates} />);
    const rate = screen.getByLabelText("Interest Rate %");
    fireEvent.change(screen.getByLabelText("Mortgage Term"), { target: { value: "15" } });
    expect(rate.value).toBe("6");

    fireEvent.change(rate, { target: { value: "6.5" } });
    fireEvent.blur(rate);
    fireEvent.change(screen.getByLabelText("Mortgage Term"), { target: { value: "30" } });
    expect(rate.value).toBe("6.5");
  });

  it("honors a rate override from the embed", () => {
    render(<App rates={rates} rateOverride={5.5} />);
    expect(screen.getByLabelText("Interest Rate %").value).toBe("5.5");
    fireEvent.change(screen.getByLabelText("Mortgage Term"), { target: { value: "15" } });
    expect(screen.getByLabelText("Interest Rate %").value).toBe("5.5");
  });

  it("re-estimates tax and insurance from price until they are edited", () => {
    render(<App rates={rates} />);
    const price = screen.getByLabelText("Listing Price $");
    const tax = screen.getByLabelText("Yearly Property Taxes");
    const insurance = screen.getByLabelText("Yearly Insurance");

    fireEvent.change(price, { target: { value: "500000" } });
    fireEvent.blur(price);
    expect(price.value).toBe("500,000");
    expect(tax.value).toBe("5,500");
    expect(insurance.value).toBe("2,500");

    fireEvent.change(tax, { target: { value: "3000" } });
    fireEvent.blur(tax);
    fireEvent.change(price, { target: { value: "600000" } });
    fireEvent.blur(price);
    expect(tax.value).toBe("3,000");
    expect(insurance.value).toBe("3,000");
  });

  it("steps values with the stepper buttons", () => {
    render(<App rates={rates} />);
    fireEvent.click(screen.getByLabelText("Increase interest rate"));
    expect(screen.getByLabelText("Interest Rate %").value).toBe("7.125");
    fireEvent.click(screen.getByLabelText("Decrease down payment"));
    expect(screen.getByLabelText("Down Payment % *").value).toBe("19");
  });

  it("does not break when the rate is cleared", () => {
    render(<App rates={rates} />);
    const rate = screen.getByLabelText("Interest Rate %");
    fireEvent.change(rate, { target: { value: "" } });
    // $320k over 360 months at 0% = $889 + $367 + $167
    expect(amount()).toBe("$1,422");
  });
});
