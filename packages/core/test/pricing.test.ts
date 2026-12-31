import { describe, expect, it } from "vitest";
import { frRcPro, midTermCharge, nlAvb, samplePolicies, yearlyPrice, type Facts } from "../src";

const nl = samplePolicies[0]!.facts;
const fr = samplePolicies[2]!.facts;

describe("yearlyPrice", () => {
  it("prices the Dutch sample", () => {
    expect(yearlyPrice(nlAvb, nl)).toEqual({ net: 12600, tax: 2646, fixed: 0, total: 15246 });
  });

  it("applies the cover limit factor", () => {
    expect(yearlyPrice(nlAvb, { ...nl, coverLimit: 2_500_000 }).net).toBe(15120);
  });

  it("adds the French flat charge after tax", () => {
    expect(yearlyPrice(frRcPro, fr)).toEqual({ net: 10000, tax: 900, fixed: 850, total: 11750 });
  });
});

describe("midTermCharge", () => {
  const term = { start: "2026-09-01", end: "2027-09-01" };
  const bigger: Facts = { ...nl, employees: 3, activities: ["graphic_design", "photography"] };

  it("charges for the days left and refunds the same amount", () => {
    expect(midTermCharge(nlAvb, nl, bigger, term, "2027-04-08")).toEqual({
      net: 2880, tax: 605, total: 3485, daysLeft: 146, daysInTerm: 365,
    });
    expect(midTermCharge(nlAvb, bigger, nl, term, "2027-04-08")).toMatchObject({
      net: -2880, tax: -605, total: -3485,
    });
  });

  it("does not charge the yearly flat charge again", () => {
    const more: Facts = { ...fr, activities: ["personal_training", "nutrition_coaching"] };
    expect(midTermCharge(frRcPro, fr, more, term, term.start)).toMatchObject({ net: 1800, tax: 162, total: 1962 });
  });
});
