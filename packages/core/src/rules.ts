import type { Activity, Decision, Facts, Field, ProductConfig } from "./types";

const isCount = (value: number) => Number.isInteger(value) && value >= 0;

export function validateFacts(config: ProductConfig, facts: Facts): string[] {
  const problems: string[] = [];
  if (facts.activities.length === 0) problems.push("Choose at least one activity.");
  if (facts.activities.some((a) => !config.activities[a])) problems.push("An activity is not part of this product.");
  if (new Set(facts.activities).size !== facts.activities.length) problems.push("An activity is listed twice.");
  if (!isCount(facts.employees)) problems.push("Employees must be a whole number, 0 or more.");
  if (!isCount(facts.revenue)) problems.push("Revenue must be a whole number, 0 or more.");
  if (!config.coverLimits.some((l) => l.amount === facts.coverLimit)) problems.push("This cover limit is not offered.");
  return problems;
}

const sameActivities = (a: Activity[], b: Activity[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Activity order does not matter. */
export function changedFields(from: Facts, to: Facts): Field[] {
  const fields: Field[] = sameActivities(from.activities, to.activities) ? [] : ["activities"];
  for (const field of ["employees", "revenue", "coverLimit"] as const) {
    if (from[field] !== to[field]) fields.push(field);
  }
  return fields;
}

/** Expects facts that already passed `validateFacts`. */
export function decide(config: ProductConfig, current: Facts, proposed: Facts, otherActivities: string[]): Decision {
  const reasons = otherActivities.map((other) => `"${other}" is not on the list for this product.`);

  for (const activity of proposed.activities) {
    const rule = config.activities[activity];
    if (rule?.kind === "refer") reasons.push(`${rule.label} needs a person to look at it.`);
  }
  const { employees, revenue } = config.referAbove;
  if (proposed.employees > employees) reasons.push(`More than ${employees} employees needs a person to look at it.`);
  if (proposed.revenue > revenue) {
    reasons.push(`Revenue above €${revenue.toLocaleString("en-US")} needs a person to look at it.`);
  }
  if (reasons.length > 0) return { outcome: "refer", reasons };

  const unchanged = changedFields(current, proposed).length === 0;
  return { outcome: unchanged ? "no_change" : "accept", reasons: [] };
}
