import {
  ACTIVITIES,
  decide,
  getProduct,
  MAX_OTHER_ACTIVITIES,
  MAX_OTHER_ACTIVITY_LENGTH,
  midTermCharge,
  validateFacts,
} from "@midterm/core";
import { z } from "zod";
import { isCrossOrigin, readBody, reply } from "@/lib/http";
import { loadPolicies } from "@/lib/policy-state";
import { getSessionId } from "@/lib/session";
import { getStore, type EventPayload } from "@/lib/store";

// The browser sends only what changed. Prices and decisions are always worked out here.
const body = z.object({
  policyId: z.string(),
  baseVersion: z.number().int().min(1),
  facts: z.object({
    activities: z.array(z.enum(ACTIVITIES)).max(ACTIVITIES.length),
    employees: z.number().int(),
    revenue: z.number().int(),
    coverLimit: z.number().int(),
  }),
  otherActivities: z.array(z.string().trim().min(1).max(MAX_OTHER_ACTIVITY_LENGTH)).max(MAX_OTHER_ACTIVITIES),
});

export async function POST(request: Request) {
  if (isCrossOrigin(request)) return reply({ error: "forbidden" }, 403);
  const input = await readBody(request, body);
  if (!input) return reply({ error: "invalid" }, 400);
  const { policyId, baseVersion, facts, otherActivities } = input;

  const sessionId = await getSessionId();
  const store = getStore();
  const policy = (await loadPolicies(store, sessionId)).find((p) => p.id === policyId);
  if (!policy) return reply({ error: "invalid" }, 400);
  if (policy.version !== baseVersion) return reply({ error: "stale" }, 409);

  const product = getProduct(policy.productId);
  const problems = validateFacts(product, facts);
  if (problems.length > 0) return reply({ error: "invalid", problems }, 400);

  const { outcome, reasons } = decide(product, policy.facts, facts, otherActivities);
  if (outcome === "no_change") return reply({ error: "no_change" }, 400);

  const payload: EventPayload = {
    version: policy.version,
    from: policy.facts,
    to: facts,
    otherActivities,
    chargeCents: null,
    reasons,
    effectiveDate: null,
  };

  if (outcome === "refer") {
    await store.refer({ sessionId, policyId, payload });
  } else {
    const effectiveDate = policy.effective;
    const { total: chargeCents } = midTermCharge(product, policy.facts, facts, policy.term, effectiveDate);
    const saved = await store.confirm({
      sessionId,
      policyId,
      baseVersion,
      facts,
      effectiveDate,
      chargeCents,
      payload: { ...payload, version: baseVersion + 1, chargeCents, effectiveDate },
    });
    if (saved === "stale") return reply({ error: "stale" }, 409);
  }

  const updated = (await loadPolicies(store, sessionId)).find((p) => p.id === policyId);
  return reply({ outcome, policy: updated });
}
