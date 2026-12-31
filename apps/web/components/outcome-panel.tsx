import { decide, getProduct, midTermCharge, validateFacts, yearlyPrice } from "@midterm/core";
import type { PolicyState } from "@/lib/policy-state";
import type { Draft } from "./change-flow";
import { FIELD_LABELS, formatCents, formatMonthly } from "./format";

interface Props {
  policy: PolicyState;
  draft: Draft;
  busy: boolean;
  onSend: () => void;
}

/** A preview only. The server works out the decision and price again when the change is sent. */
export function OutcomePanel({ policy, draft, busy, onSend }: Props) {
  return (
    <section className="card" aria-live="polite">
      <Outcome policy={policy} draft={draft} busy={busy} onSend={onSend} />
    </section>
  );
}

function Outcome({ policy, draft, busy, onSend }: Props) {
  const product = getProduct(policy.productId);
  const open = draft.unclear.filter((u) => !draft.touched.includes(u.field));
  const problems = validateFacts(product, draft.facts);

  if (open.length > 0 || problems.length > 0) {
    return (
      <>
        <h2 className="text-3xl">Almost there</h2>
        {open.length > 0 && <p className="mt-2">Check: {open.map((u) => FIELD_LABELS[u.field]).join(", ")}.</p>}
        {problems.map((problem) => (
          <p key={problem} className="mt-2">
            {problem}
          </p>
        ))}
      </>
    );
  }

  const { outcome, reasons } = decide(product, policy.facts, draft.facts, draft.otherActivities);

  if (outcome === "no_change") {
    return <p>Nothing is different from your policy yet.</p>;
  }

  if (outcome === "refer") {
    return (
      <>
        <h2 className="text-3xl">A person needs to look at this</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
        <button type="button" className="button-primary mt-5" disabled={busy} onClick={onSend}>
          Send to the team
        </button>
      </>
    );
  }

  const next = yearlyPrice(product, draft.facts);
  const due = midTermCharge(product, policy.facts, draft.facts, policy.term, policy.effective);
  const rows = [
    ["Before tax", due.net, next.net],
    ["Insurance tax", due.tax, next.tax],
    ["Fixed charge", 0, next.fixed],
    ["Total", due.total, next.total],
  ] as const;

  return (
    <>
      <h2 className="text-3xl">Your new price</h2>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-purple">Now, a month</dt>
          <dd className="font-heading text-3xl font-semibold">{formatMonthly(policy.price.total)}</dd>
        </div>
        <div>
          <dt className="text-sm text-purple">After the change, a month</dt>
          <dd className="font-heading text-3xl font-bold text-deep">{formatMonthly(next.total)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-lg">
        {due.total < 0 ? "Refund" : "Due today"}: <strong>{formatCents(Math.abs(due.total))}</strong> for the{" "}
        {due.daysLeft} days left in your policy year.
      </p>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-purple">See the breakdown</summary>
        <table className="mt-3 w-full">
          <thead>
            <tr className="text-left text-purple">
              <td />
              <th scope="col" className="py-1 text-right font-semibold">
                Rest of this year
              </th>
              <th scope="col" className="py-1 text-right font-semibold">
                New yearly price
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, rest, yearly]) => (
              <tr key={label} className="border-t border-line last:font-semibold">
                <th scope="row" className="py-1.5 text-left font-[inherit]">
                  {label}
                </th>
                <td className="text-right tabular-nums">{formatCents(rest)}</td>
                <td className="text-right tabular-nums">{formatCents(yearly)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {next.fixed > 0 && (
          <p className="mt-2">
            {product.fixedYearlyCharges.map((c) => c.label).join(", ")}: charged once a year, so not again today.
          </p>
        )}
      </details>

      <button type="button" className="button-primary mt-5" disabled={busy} onClick={onSend}>
        Confirm change
      </button>
    </>
  );
}
