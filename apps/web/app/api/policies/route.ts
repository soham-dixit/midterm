import { reply } from "@/lib/http";
import { loadPolicies } from "@/lib/policy-state";
import { getSessionId } from "@/lib/session";
import { getStore } from "@/lib/store";

export async function GET() {
  const sessionId = await getSessionId();
  return reply(await loadPolicies(getStore(), sessionId));
}
