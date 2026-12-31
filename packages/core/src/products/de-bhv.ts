import type { ProductConfig } from "../types";

export const deBhv: ProductConfig = {
  id: "de-bhv",
  country: "DE",
  countryName: "Germany",
  productName: "Betriebshaftpflicht",
  englishName: "Business liability",
  taxBps: 1900,
  fixedYearlyCharges: [],
  baseCents: 7000,
  employeeCents: 3000,
  revenueCentsPer10k: 400,
  coverLimits: [
    { amount: 3_000_000, factorBps: 10000 },
    { amount: 5_000_000, factorBps: 11500 },
    { amount: 10_000_000, factorBps: 13500 },
  ],
  activities: {
    carpentry: { label: "Carpentry", kind: "rated", yearlyCents: 6000 },
    furniture_assembly: { label: "Furniture assembly", kind: "rated", yearlyCents: 2400 },
    roof_work: { label: "Roof work", kind: "refer" },
  },
  referAbove: { employees: 15, revenue: 1_000_000 },
};
