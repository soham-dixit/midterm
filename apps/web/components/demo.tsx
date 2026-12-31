"use client";

import { useCallback, useEffect, useState } from "react";
import type { PolicyState } from "@/lib/policy-state";
import { ChangeFlow } from "./change-flow";
import { HistoryPanel } from "./history-panel";
import { PolicyPicker } from "./policy-picker";

export function Demo() {
  const [policies, setPolicies] = useState<PolicyState[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/policies");
      if (!response.ok) throw new Error();
      setPolicies(await response.json());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (failed) {
    return (
      <div className="card" role="alert">
        <p>The sample policies did not load.</p>
        <button type="button" className="button-secondary mt-3" onClick={load}>
          Try again
        </button>
      </div>
    );
  }
  if (!policies) return <p className="card" role="status">Loading sample policies...</p>;

  const selected = policies.find((p) => p.id === selectedId) ?? policies[0]!;
  const replace = (policy: PolicyState) => setPolicies(policies.map((p) => (p.id === policy.id ? policy : p)));

  return (
    <>
      <PolicyPicker policies={policies} selectedId={selected.id} onSelect={setSelectedId} />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ChangeFlow key={selected.id} policy={selected} onSaved={replace} onStale={load} />
        <HistoryPanel policy={selected} />
      </div>
    </>
  );
}
