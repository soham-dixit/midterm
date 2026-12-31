"use client";

import { getProduct, type Facts, type Field, type Proposal } from "@midterm/core";
import { useState } from "react";
import type { PolicyState } from "@/lib/policy-state";
import { ChangeBox } from "./change-box";
import { OutcomePanel } from "./outcome-panel";
import { ProposalForm } from "./proposal-form";

export interface Draft extends Proposal {
  /** Fields the visitor has set or confirmed by hand. Their quotes and warnings no longer apply. */
  touched: Field[];
}

type Busy = "reading" | "sending" | null;

interface Props {
  policy: PolicyState;
  onSaved: (policy: PolicyState) => void;
  onStale: () => Promise<void>;
}

const manualDraft = (facts: Facts): Draft => ({
  facts: { ...facts, activities: [...facts.activities] },
  evidence: [],
  unclear: [],
  otherActivities: [],
  touched: [],
});

const postJson = (url: string, body: unknown) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function ChangeFlow({ policy, onSaved, onStale }: Props) {
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [notice, setNotice] = useState("");
  const product = getProduct(policy.productId);

  function startByHand(note: string) {
    setDraft((current) => current ?? manualDraft(policy.facts));
    setNotice(note);
  }

  async function read() {
    setBusy("reading");
    setNotice("");
    try {
      const response = await postJson("/api/changes/read", { policyId: policy.id, message });
      if (!response.ok) throw new Error();
      const result: { proposal: Proposal | null; reason?: "unavailable" | "limit" } = await response.json();
      if (result.proposal) {
        setDraft({ ...result.proposal, touched: [] });
        setNotice("Here is what we read. Check it and correct anything that is wrong.");
      } else if (result.reason === "limit") {
        startByHand("Today's limit for reading messages is reached. Fill in your change below.");
      } else {
        startByHand("We could not read your message just now. Fill in your change below.");
      }
    } catch {
      startByHand("We could not read your message just now. Fill in your change below.");
    }
    setBusy(null);
  }

  async function send() {
    if (!draft) return;
    setBusy("sending");
    setNotice("");
    try {
      const response = await postJson("/api/changes/confirm", {
        policyId: policy.id,
        baseVersion: policy.version,
        facts: draft.facts,
        otherActivities: draft.otherActivities,
      });
      if (response.status === 409) {
        await onStale();
        setDraft(null);
        setNotice("Your policy changed in another tab. This is the latest version, so please make your change again.");
      } else {
        if (!response.ok) throw new Error();
        const result: { outcome: "accept" | "refer"; policy: PolicyState } = await response.json();
        onSaved(result.policy);
        setDraft(null);
        setMessage("");
        setNotice(
          result.outcome === "accept"
            ? "Done. Your new cover starts tomorrow."
            : "Sent to the team. Your policy stays the same until someone has looked at it.",
        );
      }
    } catch {
      setNotice("That did not go through. Please try again.");
    }
    setBusy(null);
  }

  return (
    <div className="space-y-6">
      <ChangeBox
        examples={policy.examples}
        language={product.country.toLowerCase()}
        message={message}
        reading={busy === "reading"}
        disabled={busy !== null}
        onMessage={setMessage}
        onRead={read}
        onByHand={() => startByHand("")}
      />
      <p aria-live="polite" className={notice ? "rounded-card bg-mist px-5 py-4 font-semibold text-deep" : "sr-only"}>
        {notice}
      </p>
      {draft && (
        <>
          <ProposalForm policy={policy} draft={draft} onChange={setDraft} />
          <OutcomePanel policy={policy} draft={draft} busy={busy !== null} onSend={send} />
        </>
      )}
    </div>
  );
}
