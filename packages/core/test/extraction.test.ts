import { describe, expect, it } from "vitest";
import { applyExtraction, nlAvb, samplePolicies, type Extraction } from "../src";

const current = samplePolicies[0]!.facts;
const empty: Extraction = {
  addActivities: [], removeActivities: [], otherActivities: [],
  employees: null, revenue: null, coverLimit: null, unclear: [],
};
const read = (message: string, part: Partial<Extraction>) =>
  applyExtraction(nlAvb, current, message, { ...empty, ...part });

describe("applyExtraction", () => {
  it("adds to the current number of employees and keeps the quote", () => {
    const result = read("Ik heb TWEE  mensen aangenomen.", {
      employees: { mode: "add", value: 2, quote: "twee mensen" },
    });
    expect(result.facts.employees).toBe(3);
    expect(result.evidence).toEqual([{ field: "employees", quote: "twee mensen" }]);
  });

  it("drops a value with an invented quote", () => {
    const result = read("Mijn omzet is flink gestegen.", {
      revenue: { value: 200_000, quote: "omzet is 200000" },
    });
    expect(result.facts.revenue).toBe(current.revenue);
    expect(result.unclear).toEqual([{ field: "revenue", quote: null }]);
  });

  it("treats another product's activity as an other activity", () => {
    const result = read("Ik doe nu ook dakwerk.", {
      addActivities: [{ activity: "roof_work", quote: "dakwerk" }],
    });
    expect(result.facts.activities).toEqual(current.activities);
    expect(result.otherActivities).toEqual(["roof work"]);
  });

  it("marks a cover limit that is not offered as unclear", () => {
    const result = read("Ik wil 3 miljoen dekking.", {
      coverLimit: { value: 3_000_000, quote: "3 miljoen" },
    });
    expect(result.facts.coverLimit).toBe(current.coverLimit);
    expect(result.unclear).toEqual([{ field: "coverLimit", quote: "3 miljoen" }]);
  });
});
