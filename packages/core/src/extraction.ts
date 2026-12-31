import { z } from "zod";
import { ACTIVITIES, type Activity, type Facts, type Field, type ProductConfig } from "./types";

const activityMention = z.object({ activity: z.enum(ACTIVITIES), quote: z.string() });
const amount = z.object({ value: z.number().int(), quote: z.string() });

export const extractionSchema = z.object({
  addActivities: z.array(activityMention),
  removeActivities: z.array(activityMention),
  otherActivities: z.array(z.object({ description: z.string(), quote: z.string() })),
  employees: z.object({ mode: z.enum(["set", "add"]), value: z.number().int(), quote: z.string() }).nullable(),
  revenue: amount.nullable(),
  coverLimit: amount.nullable(),
  unclear: z.array(z.object({ field: z.enum(["activities", "employees", "revenue", "coverLimit"]), quote: z.string() })),
});
export type Extraction = z.infer<typeof extractionSchema>;

export interface Proposal {
  facts: Facts;
  evidence: { field: Field; quote: string }[];
  unclear: { field: Field; quote: string | null }[];
  otherActivities: string[];
}

export const MAX_OTHER_ACTIVITIES = 5;
export const MAX_OTHER_ACTIVITY_LENGTH = 80;

const normalise = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

/** Turns what the model read into a proposed change. Nothing without a real quote from the message gets through. */
export function applyExtraction(
  config: ProductConfig,
  current: Facts,
  message: string,
  extraction: Extraction,
): Proposal {
  const haystack = normalise(message);
  const isQuoted = (quote: string) => normalise(quote) !== "" && haystack.includes(normalise(quote));

  const facts: Facts = { ...current, activities: [...current.activities] };
  const evidence: Proposal["evidence"] = [];
  const unclear: Proposal["unclear"] = [];
  const others: string[] = [];

  const markUnclear = (field: Field, quote: string | null) => {
    if (!unclear.some((u) => u.field === field)) unclear.push({ field, quote });
  };
  const verified = (field: Field, quote: string) => {
    if (isQuoted(quote)) return true;
    markUnclear(field, null);
    return false;
  };
  const addOther = (description: string) => {
    const text = description.trim().slice(0, MAX_OTHER_ACTIVITY_LENGTH);
    if (text && !others.includes(text)) others.push(text);
  };

  for (const { field, quote } of extraction.unclear) markUnclear(field, isQuoted(quote) ? quote : null);

  const mentions = (list: { activity: Activity; quote: string }[]) =>
    list.filter((m) => verified("activities", m.quote));

  for (const { activity, quote } of mentions(extraction.removeActivities)) {
    if (!facts.activities.includes(activity)) continue;
    facts.activities = facts.activities.filter((a) => a !== activity);
    evidence.push({ field: "activities", quote });
  }
  for (const { activity, quote } of mentions(extraction.addActivities)) {
    if (!config.activities[activity]) {
      addOther(activity.replaceAll("_", " "));
      continue;
    }
    if (!facts.activities.includes(activity)) facts.activities.push(activity);
    evidence.push({ field: "activities", quote });
  }
  for (const { description, quote } of extraction.otherActivities) {
    if (verified("activities", quote)) addOther(description);
  }

  const setValue = (field: "employees" | "revenue" | "coverLimit", value: number, quote: string) => {
    const offered = field !== "coverLimit" || config.coverLimits.some((l) => l.amount === value);
    if (value < 0 || !offered) return markUnclear(field, quote);
    facts[field] = value;
    evidence.push({ field, quote });
  };

  const { employees, revenue, coverLimit } = extraction;
  if (employees && verified("employees", employees.quote)) {
    const value = employees.mode === "add" ? current.employees + employees.value : employees.value;
    setValue("employees", value, employees.quote);
  }
  if (revenue && verified("revenue", revenue.quote)) setValue("revenue", revenue.value, revenue.quote);
  if (coverLimit && verified("coverLimit", coverLimit.quote)) {
    setValue("coverLimit", coverLimit.value, coverLimit.quote);
  }

  return { facts, evidence, unclear, otherActivities: others.slice(0, MAX_OTHER_ACTIVITIES) };
}
