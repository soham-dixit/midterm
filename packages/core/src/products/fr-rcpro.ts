import type { ProductConfig } from "../types";

export const frRcPro: ProductConfig = {
  id: "fr-rcpro",
  country: "FR",
  countryName: "France",
  productName: "RC Pro",
  englishName: "Professional liability",
  taxBps: 900,
  fixedYearlyCharges: [{ label: "Terrorism fund charge", cents: 850 }],
  baseCents: 5500,
  employeeCents: 2000,
  revenueCentsPer10k: 300,
  coverLimits: [
    { amount: 50_000, factorBps: 8000 },
    { amount: 100_000, factorBps: 9000 },
    { amount: 250_000, factorBps: 10000 },
    { amount: 1_000_000, factorBps: 13000 },
  ],
  activities: {
    personal_training: { label: "Personal training", kind: "rated", yearlyCents: 3000 },
    nutrition_coaching: { label: "Nutrition coaching", kind: "rated", yearlyCents: 1800 },
    climbing_instruction: { label: "Climbing instruction", kind: "refer" },
  },
  referAbove: { employees: 8, revenue: 300_000 },
};
