import type { ProductConfig } from "../types";

export const nlAvb: ProductConfig = {
  id: "nl-avb",
  country: "NL",
  countryName: "Netherlands",
  productName: "Bedrijfsaansprakelijkheid (AVB)",
  englishName: "Business liability",
  taxBps: 2100,
  fixedYearlyCharges: [],
  baseCents: 6000,
  employeeCents: 1800,
  revenueCentsPer10k: 300,
  coverLimits: [
    { amount: 1_250_000, factorBps: 10000 },
    { amount: 2_500_000, factorBps: 12000 },
  ],
  activities: {
    graphic_design: { label: "Graphic design", kind: "rated", yearlyCents: 2400 },
    photography: { label: "Photography", kind: "rated", yearlyCents: 3600 },
    drone_filming: { label: "Drone filming", kind: "refer" },
  },
  referAbove: { employees: 10, revenue: 500_000 },
};
