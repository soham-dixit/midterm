import { describe, expect, it } from "vitest";
import { decide, nlAvb, samplePolicies, validateFacts, type Facts } from "../src";

const current = samplePolicies[0]!.facts;
const outcome = (change: Partial<Facts>, other: string[] = []) =>
  decide(nlAvb, current, { ...current, ...change }, other).outcome;

describe("decide", () => {
  it("accepts a change within the limits", () => {
    expect(outcome({ employees: 3 })).toBe("accept");
  });

  it("refers a refer activity", () => {
    expect(outcome({ activities: ["graphic_design", "drone_filming"] })).toBe("refer");
  });

  it("refers above the employee limit only", () => {
    expect(outcome({ employees: 11 })).toBe("refer");
    expect(outcome({ employees: 10 })).toBe("accept");
  });

  it("refers an other activity", () => {
    expect(outcome({}, ["catering"])).toBe("refer");
  });

  it("sees no change when only the activity order differs", () => {
    const two: Facts = { ...current, activities: ["graphic_design", "photography"] };
    const reordered: Facts = { ...current, activities: ["photography", "graphic_design"] };
    expect(decide(nlAvb, two, reordered, []).outcome).toBe("no_change");
  });
});

describe("validateFacts", () => {
  it("rejects a cover limit that is not offered", () => {
    expect(validateFacts(nlAvb, { ...current, coverLimit: 3_000_000 })).toHaveLength(1);
  });
});
