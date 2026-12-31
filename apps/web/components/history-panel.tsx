import { changedFields } from "@midterm/core";
import type { HistoryEntry, PolicyState } from "@/lib/policy-state";
import { FIELD_LABELS, formatCents, formatDate, formatValue } from "./format";

const TITLES: Record<HistoryEntry["type"], string> = {
  issued: "Policy issued",
  change_confirmed: "Change confirmed",
  change_referred: "Change sent to the team",
};

export function HistoryPanel({ policy }: { policy: PolicyState }) {
  return (
    <aside className="card lg:sticky lg:top-6" aria-labelledby="history-heading">
      <h2 id="history-heading" className="text-3xl">
        What operations sees
      </h2>
      <p className="mt-1 text-sm">
        {policy.business}, version {policy.version}. Renews on {formatDate(policy.term.end)}.
      </p>
      <ol className="mt-4" aria-live="polite">
        {policy.history.map((entry) => (
          <Entry key={entry.key} productId={policy.productId} entry={entry} />
        ))}
      </ol>
    </aside>
  );
}

function Entry({ productId, entry }: { productId: string; entry: HistoryEntry }) {
  const { type, version, date, from, to, otherActivities, chargeCents, reasons } = entry;
  const referred = type === "change_referred";

  return (
    <li className="border-t border-line py-4 last:pb-0">
      <h3 className="text-xl">{TITLES[type]}</h3>
      <p className="text-sm text-purple">
        Version {version}, {type === "change_confirmed" ? "cover from " : ""}
        {formatDate(date)}
      </p>
      {from && to && (
        <ul className="mt-2 space-y-1 text-sm">
          {changedFields(from, to).map((field) => (
            <li key={field}>
              {FIELD_LABELS[field]}: {formatValue(productId, field, from)} →{" "}
              <strong>{formatValue(productId, field, to)}</strong>
            </li>
          ))}
          {otherActivities.map((other) => (
            <li key={other}>
              Also mentioned: <strong>{other}</strong>
            </li>
          ))}
        </ul>
      )}
      {type !== "issued" && (
        <p className="mt-2 text-sm">
          {chargeCents === null
            ? "No price yet"
            : `${chargeCents < 0 ? "Refund" : "Charge"} ${formatCents(Math.abs(chargeCents))}`}
          . Decided by: <strong>{referred ? "Needs a person" : "Rules"}</strong>
        </p>
      )}
      {reasons.length > 0 && <p className="mt-1 text-sm">{reasons.join(" ")}</p>}
    </li>
  );
}
