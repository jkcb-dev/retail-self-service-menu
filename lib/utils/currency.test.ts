import { describe, it, expect } from "vitest";
import { formatCurrency } from "./currency";

describe("formatCurrency", () => {
  it("formats MXN with the peso symbol and two decimals", () => {
    expect(formatCurrency(120, "MXN")).toBe("$120.00");
  });

  it("formats USD with the dollar symbol and two decimals", () => {
    expect(formatCurrency(19.5, "USD")).toBe("$19.50");
  });

  it("formats a value with more than two decimals by rounding to two", () => {
    expect(formatCurrency(19.999, "USD")).toBe("$20.00");
  });

  it("formats zero", () => {
    expect(formatCurrency(0, "MXN")).toBe("$0.00");
  });

  it("falls back to the currency code as a prefix for an unrecognized currency", () => {
    expect(formatCurrency(50, "XYZ")).toBe("XYZ 50.00");
  });
});
