import { getProduct, type Facts, type Field } from "@midterm/core";

const money = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const wholeMoney = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const shortMoney = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatCents = (cents: number) => money.format(cents / 100);
export const formatEuros = (euros: number) => wholeMoney.format(euros);
export const formatShortEuros = (euros: number) => shortMoney.format(euros);
export const formatMonthly = (yearlyCents: number) => formatCents(Math.round(yearlyCents / 12));
export const formatDate = (date: string) => day.format(new Date(`${date}T00:00:00Z`));

export const FIELD_LABELS: Record<Field, string> = {
  activities: "Activities",
  employees: "Employees, not counting you",
  revenue: "Yearly revenue",
  coverLimit: "Cover limit",
};

export function formatValue(productId: string, field: Field, facts: Facts): string {
  if (field === "activities") {
    const { activities } = getProduct(productId);
    return facts.activities.map((a) => activities[a]?.label ?? a).join(", ") || "None";
  }
  if (field === "employees") return Number.isNaN(facts.employees) ? "Empty" : String(facts.employees);
  return Number.isNaN(facts[field]) ? "Empty" : formatEuros(facts[field]);
}
