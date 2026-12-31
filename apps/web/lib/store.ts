import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Facts } from "@midterm/core";

export interface EventPayload {
  version: number;
  from: Facts;
  to: Facts;
  otherActivities: string[];
  chargeCents: number | null;
  reasons: string[];
  effectiveDate: string | null;
}

export interface VersionRow {
  policyId: string;
  version: number;
  facts: Facts;
}

export interface EventRow {
  id: number;
  policyId: string;
  type: "change_confirmed" | "change_referred";
  payload: EventPayload;
  createdAt: string;
}

interface Change {
  sessionId: string;
  policyId: string;
  payload: EventPayload;
}

export interface ConfirmInput extends Change {
  baseVersion: number;
  facts: Facts;
  effectiveDate: string;
  chargeCents: number;
}

export interface Store {
  load(sessionId: string): Promise<{ versions: VersionRow[]; events: EventRow[] }>;
  confirm(input: ConfirmInput): Promise<"ok" | "stale">;
  refer(input: Change): Promise<void>;
  takeAiCall(sessionId: string): Promise<boolean>;
}

const AI_CALLS_PER_VISITOR = 20;
const AI_CALLS_PER_DAY = 300;

function supabaseStore(url: string, key: string): Store {
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const unwrap = <T>({ data, error }: { data: T; error: { message: string } | null }): T => {
    if (error) throw new Error(`Database request failed: ${error.message}`);
    return data;
  };

  return {
    async load(sessionId) {
      const [versions, events] = await Promise.all([
        db.from("policy_versions").select("policy_id, version, facts").eq("session_id", sessionId).order("version"),
        db.from("policy_events").select("id, policy_id, type, payload, created_at").eq("session_id", sessionId).order("id"),
      ]);
      return {
        versions: (unwrap(versions) ?? []).map((r) => ({ policyId: r.policy_id, version: r.version, facts: r.facts })),
        events: (unwrap(events) ?? []).map((r) => ({
          id: r.id,
          policyId: r.policy_id,
          type: r.type,
          payload: r.payload,
          createdAt: r.created_at,
        })),
      };
    },
    async confirm(input) {
      const saved = unwrap(
        await db.rpc("confirm_change", {
          p_session_id: input.sessionId,
          p_policy_id: input.policyId,
          p_base_version: input.baseVersion,
          p_facts: input.facts,
          p_effective_date: input.effectiveDate,
          p_charge_cents: input.chargeCents,
          p_payload: input.payload,
        }),
      );
      return saved ? "ok" : "stale";
    },
    async refer({ sessionId, policyId, payload }) {
      unwrap(
        await db
          .from("policy_events")
          .insert({ session_id: sessionId, policy_id: policyId, type: "change_referred", payload }),
      );
    },
    async takeAiCall(sessionId) {
      const allowed = unwrap(
        await db.rpc("take_ai_call", {
          p_session_id: sessionId,
          p_session_limit: AI_CALLS_PER_VISITOR,
          p_total_limit: AI_CALLS_PER_DAY,
        }),
      );
      return allowed === true;
    },
  };
}

interface Memory {
  versions: (VersionRow & { sessionId: string })[];
  events: (EventRow & { sessionId: string })[];
  calls: Map<string, number>;
}

function memoryStore(): Store {
  // On globalThis so the data survives hot reloads and is shared between routes.
  const holder = globalThis as typeof globalThis & { midtermMemory?: Memory };
  const memory: Memory = (holder.midtermMemory ??= { versions: [], events: [], calls: new Map() });

  const addEvent = ({ sessionId, policyId, payload }: Change, type: EventRow["type"]) => {
    const id = memory.events.length + 1;
    memory.events.push({ id, sessionId, policyId, type, payload, createdAt: new Date().toISOString() });
  };

  return {
    async load(sessionId) {
      return {
        versions: memory.versions.filter((v) => v.sessionId === sessionId),
        events: memory.events.filter((e) => e.sessionId === sessionId),
      };
    },
    async confirm(input) {
      const { sessionId, policyId, baseVersion, facts } = input;
      const current = memory.versions.filter((v) => v.sessionId === sessionId && v.policyId === policyId).length + 1;
      if (current !== baseVersion) return "stale";
      memory.versions.push({ sessionId, policyId, version: baseVersion + 1, facts });
      addEvent(input, "change_confirmed");
      return "ok";
    },
    async refer(input) {
      addEvent(input, "change_referred");
    },
    async takeAiCall(sessionId) {
      const day = new Date().toISOString().slice(0, 10);
      const take = (key: string, limit: number) => {
        const calls = (memory.calls.get(`${day}:${key}`) ?? 0) + 1;
        memory.calls.set(`${day}:${key}`, calls);
        return calls <= limit;
      };
      return take(sessionId, AI_CALLS_PER_VISITOR) && take("total", AI_CALLS_PER_DAY);
    },
  };
}

export function getStore(): Store {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (url && key) return supabaseStore(url, key);
  if (process.env.NODE_ENV === "production") throw new Error("Supabase is not configured");
  return memoryStore();
}
