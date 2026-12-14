import { describe, expect, it } from "vitest";
import { fallAlertPrice } from "@iris/prices/alert-rules";

/**
 * `fallAlertPrice` is the chart-facing inverse of `shouldAlert`: it turns the
 * product's fall rules into the one absolute price the detail page draws as a
 * dashed "alert at …" line. It must stay consistent with `shouldAlert`'s
 * OR-semantics, or the line would promise an alert that never fires (or vice
 * versa).
 */
describe("fallAlertPrice", () => {
  it("returns null when no rules are configured", () => {
    expect(fallAlertPrice(100, null)).toBeNull();
  });

  it("returns null for the default \"alert on any change\" (no absolute price)", () => {
    expect(fallAlertPrice(100, { anyChange: true })).toBeNull();
  });

  it("returns null when only rise thresholds are configured", () => {
    expect(fallAlertPrice(100, { risePct: 10, riseAbs: 5 })).toBeNull();
  });

  it("subtracts an absolute fall threshold", () => {
    expect(fallAlertPrice(100, { fallAbs: 10 })).toBe(90);
  });

  it("applies a percentage fall threshold", () => {
    expect(fallAlertPrice(100, { fallPct: 20 })).toBe(80);
  });

  it("uses the easier of abs/pct (the higher price, matching shouldAlert's OR)", () => {
    // -10% = 90 vs -$25 = 75 → either triggers, so 90 is where it first fires.
    expect(fallAlertPrice(100, { fallAbs: 25, fallPct: 10 })).toBe(90);
    expect(fallAlertPrice(100, { fallAbs: 5, fallPct: 40 })).toBe(95);
  });

  it("rounds to cents like the stored price", () => {
    expect(fallAlertPrice(99.99, { fallPct: 33 })).toBe(66.99);
  });

  it("returns null when the threshold lands on or below zero", () => {
    expect(fallAlertPrice(100, { fallAbs: 100 })).toBeNull();
    expect(fallAlertPrice(100, { fallAbs: 150 })).toBeNull();
  });

  it("returns null for a non-positive or non-finite current price", () => {
    expect(fallAlertPrice(0, { fallAbs: 10 })).toBeNull();
    expect(fallAlertPrice(Number.NaN, { fallAbs: 10 })).toBeNull();
  });
});
