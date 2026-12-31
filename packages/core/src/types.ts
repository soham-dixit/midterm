export type Country = "NL" | "DE" | "FR";

export const ACTIVITIES = [
  "graphic_design", "photography", "drone_filming", "carpentry", "furniture_assembly",
  "roof_work", "personal_training", "nutrition_coaching", "climbing_instruction",
] as const;
export type Activity = (typeof ACTIVITIES)[number];

/** `employees` excludes the owner. `revenue` and `coverLimit` are whole euros. */
export interface Facts {
  activities: Activity[];
  employees: number;
  revenue: number;
  coverLimit: number;
}

export type ActivityRule =
  | { label: string; kind: "rated"; yearlyCents: number }
  | { label: string; kind: "refer" };

export interface ProductConfig {
  id: string;
  country: Country;
  countryName: string;
  productName: string;
  englishName: string;
  taxBps: number;
  fixedYearlyCharges: { label: string; cents: number }[];
  baseCents: number;
  employeeCents: number;
  revenueCentsPer10k: number;
  coverLimits: { amount: number; factorBps: number }[];
  activities: Partial<Record<Activity, ActivityRule>>;
  referAbove: { employees: number; revenue: number };
}

/** `end` is the renewal date and is not covered by the term. */
export interface Term {
  start: string;
  end: string;
}

export interface YearlyPrice {
  net: number;
  tax: number;
  fixed: number;
  total: number;
}

export interface MidTermCharge {
  net: number;
  tax: number;
  total: number;
  daysLeft: number;
  daysInTerm: number;
}

export type Decision = { outcome: "accept" | "refer" | "no_change"; reasons: string[] };
export type Field = "activities" | "employees" | "revenue" | "coverLimit";
