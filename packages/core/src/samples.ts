import type { Facts } from "./types";

export interface SamplePolicy {
  id: string;
  productId: string;
  business: string;
  place: string;
  facts: Facts;
  startedMonthsAgo: number;
  examples: { text: string; english: string }[];
}

export const samplePolicies: SamplePolicy[] = [
  {
    id: "nl-studio-noor",
    productId: "nl-avb",
    business: "Studio Noor",
    place: "Utrecht",
    facts: { activities: ["graphic_design"], employees: 1, revenue: 80_000, coverLimit: 1_250_000 },
    startedMonthsAgo: 4,
    examples: [
      {
        text: "Ik heb twee mensen aangenomen en doe nu ook fotografie.",
        english: "I've hired two people and now also do photography.",
      },
      { text: "Ik ga ook filmen met een drone.", english: "I'm also going to film with a drone." },
      { text: "Mijn omzet is flink gestegen.", english: "My revenue has gone up a lot." },
    ],
  },
  {
    id: "de-holz-form",
    productId: "de-bhv",
    business: "Holz & Form",
    place: "Köln",
    facts: { activities: ["carpentry"], employees: 2, revenue: 180_000, coverLimit: 3_000_000 },
    startedMonthsAgo: 7,
    examples: [
      {
        text: "Wir haben einen neuen Mitarbeiter und bauen jetzt auch Möbel auf.",
        english: "We have a new employee and now also assemble furniture.",
      },
      { text: "Wir brauchen 5 Millionen Euro Deckung.", english: "We need €5 million of cover." },
      { text: "Wir machen jetzt auch Dacharbeiten.", english: "We now also do roof work." },
    ],
  },
  {
    id: "fr-studio-elan",
    productId: "fr-rcpro",
    business: "Studio Élan",
    place: "Lyon",
    facts: { activities: ["personal_training"], employees: 0, revenue: 45_000, coverLimit: 250_000 },
    startedMonthsAgo: 2,
    examples: [
      {
        text: "Je propose aussi du coaching en nutrition et mon chiffre d'affaires passe à 70 000 €.",
        english: "I also offer nutrition coaching and my revenue is going up to €70,000.",
      },
      { text: "J'encadre aussi des séances d'escalade.", english: "I also run climbing sessions." },
      { text: "Je veux un plafond d'un million d'euros.", english: "I want a €1 million limit." },
    ],
  },
];
