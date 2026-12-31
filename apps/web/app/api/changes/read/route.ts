import { applyExtraction, getProduct } from "@midterm/core";
import { z } from "zod";
import { isCrossOrigin, readBody, reply } from "@/lib/http";
import { loadPolicies } from "@/lib/policy-state";
import { readChange } from "@/lib/read-change";
import { getSessionId } from "@/lib/session";
import { getStore } from "@/lib/store";

export const maxDuration = 60;

const body = z.object({ policyId: z.string(), message: z.string().trim().min(3).max(500) });

export async function POST(request: Request) {
  if (isCrossOrigin(request)) return reply({ error: "forbidden" }, 403);
  const input = await readBody(request, body);
  if (!input) return reply({ error: "invalid" }, 400);

  const sessionId = await getSessionId();
  const store = getStore();
  const policy = (await loadPolicies(store, sessionId)).find((p) => p.id === input.policyId);
  if (!policy) return reply({ error: "invalid" }, 400);
  if (!(await store.takeAiCall(sessionId))) return reply({ proposal: null, reason: "limit" });

  const product = getProduct(policy.productId);
  const extraction = await readChange(product, policy.facts, input.message);
  if (!extraction) return reply({ proposal: null, reason: "unavailable" });
  return reply({ proposal: applyExtraction(product, policy.facts, input.message, extraction) });
}
