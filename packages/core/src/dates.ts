import type { Term } from "./types";

const DAY_MS = 86_400_000;

const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function addDays(date: string, days: number): string {
  return toIso(toUtc(date) + days * DAY_MS);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** A one-year term starting on the first of the month, `startedMonthsAgo` months before `today`. */
export function termFor(today: string, startedMonthsAgo: number): Term {
  const [year, month] = today.split("-").map(Number) as [number, number];
  const monthIndex = month - 1 - startedMonthsAgo;
  return {
    start: toIso(Date.UTC(year, monthIndex, 1)),
    end: toIso(Date.UTC(year + 1, monthIndex, 1)),
  };
}
