import "server-only";
import {
  addDays,
  getProduct,
  samplePolicies,
  termFor,
  yearlyPrice,
  type Facts,
  type SamplePolicy,
  type Term,
  type YearlyPrice,
} from "@midterm/core";
import type { EventRow, Store, VersionRow } from "./store";

export interface HistoryEntry {
  key: string;
  type: "issued" | EventRow["type"];
  version: number;
  date: string;
  from: Facts | null;
  to: Facts | null;
  otherActivities: string[];
  chargeCents: number | null;
  reasons: string[];
}

export interface PolicyState {
  id: string;
  productId: string;
  business: string;
  place: string;
  examples: SamplePolicy["examples"];
  facts: Facts;
  version: number;
  term: Term;
  effective: string;
  price: YearlyPrice;
  history: HistoryEntry[];
}

const amsterdamDate = (instant: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(instant);

function buildPolicyState(
  sample: SamplePolicy,
  versions: VersionRow[],
  events: EventRow[],
  today: string,
): PolicyState {
  const latest = versions.filter((v) => v.policyId === sample.id).sort((a, b) => b.version - a.version)[0];
  const facts = latest?.facts ?? sample.facts;
  const term = termFor(today, sample.startedMonthsAgo);

  const changes: HistoryEntry[] = events
    .filter((e) => e.policyId === sample.id)
    .sort((a, b) => b.id - a.id)
    .map(({ id, type, payload, createdAt }) => ({
      key: String(id),
      type,
      version: payload.version,
      date: payload.effectiveDate ?? amsterdamDate(new Date(createdAt)),
      from: payload.from,
      to: payload.to,
      otherActivities: payload.otherActivities,
      chargeCents: payload.chargeCents,
      reasons: payload.reasons,
    }));
  const issued: HistoryEntry = {
    key: "issued",
    type: "issued",
    version: 1,
    date: term.start,
    from: null,
    to: null,
    otherActivities: [],
    chargeCents: null,
    reasons: [],
  };

  return {
    id: sample.id,
    productId: sample.productId,
    business: sample.business,
    place: sample.place,
    examples: sample.examples,
    facts,
    version: latest?.version ?? 1,
    term,
    effective: addDays(today, 1),
    price: yearlyPrice(getProduct(sample.productId), facts),
    history: [...changes, issued],
  };
}

export async function loadPolicies(store: Store, sessionId: string): Promise<PolicyState[]> {
  const { versions, events } = await store.load(sessionId);
  const today = amsterdamDate(new Date());
  return samplePolicies.map((sample) => buildPolicyState(sample, versions, events, today));
}
