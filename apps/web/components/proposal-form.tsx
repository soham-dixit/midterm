import { changedFields, getProduct, type Activity, type Facts, type Field } from "@midterm/core";
import type { PolicyState } from "@/lib/policy-state";
import type { Draft } from "./change-flow";
import { FIELD_LABELS, formatEuros, formatValue } from "./format";

interface Props {
  policy: PolicyState;
  draft: Draft;
  onChange: (draft: Draft) => void;
}

export function ProposalForm({ policy, draft, onChange }: Props) {
  const product = getProduct(policy.productId);
  const changed = changedFields(policy.facts, draft.facts);

  const edit = (field: Field, value: Partial<Facts>) =>
    onChange({
      ...draft,
      facts: { ...draft.facts, ...value },
      touched: draft.touched.includes(field) ? draft.touched : [...draft.touched, field],
    });

  const toggle = (activity: Activity, checked: boolean) =>
    edit("activities", {
      activities: checked
        ? [...draft.facts.activities, activity]
        : draft.facts.activities.filter((a) => a !== activity),
    });

  const numberInput = (field: "employees" | "revenue") => (
    <input
      id={field}
      type="number"
      inputMode="numeric"
      min={0}
      step={1}
      className="input"
      value={Number.isNaN(draft.facts[field]) ? "" : draft.facts[field]}
      onChange={(event) => edit(field, { [field]: event.target.valueAsNumber })}
    />
  );

  function row(field: Field, control: React.ReactNode) {
    const touched = draft.touched.includes(field);
    const unclear = touched ? undefined : draft.unclear.find((u) => u.field === field);
    const isChanged = changed.includes(field);
    const quotes = touched ? [] : draft.evidence.filter((e) => e.field === field).map((e) => e.quote);

    return (
      <div
        className={`rounded-button border-2 p-4 ${
          unclear ? "border-purple bg-mist" : isChanged ? "border-deep" : "border-line"
        }`}
      >
        {control}
        {isChanged && (
          <p className="mt-3 text-sm">
            <span className="text-purple">Was </span>
            <s>{formatValue(product.id, field, policy.facts)}</s>
            <span className="text-purple">, now </span>
            <strong>{formatValue(product.id, field, draft.facts)}</strong>
          </p>
        )}
        {isChanged && quotes.length > 0 && (
          <p className="mt-1 text-sm">From your words: {[...new Set(quotes)].map((q) => `“${q}”`).join(", ")}</p>
        )}
        {unclear && (
          <div className="mt-3 text-sm">
            <p className="font-semibold text-deep">
              {unclear.quote ? "You mentioned this, but I need the exact value" : "Please check this one"}
              {unclear.quote && <span className="font-normal">: “{unclear.quote}”</span>}
            </p>
            <button type="button" className="link mt-1" onClick={() => edit(field, {})}>
              {isChanged ? "This is right" : "No change here"}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="card" aria-labelledby="proposal-heading">
      <h2 id="proposal-heading" className="text-3xl">
        Your change
      </h2>
      <div className="mt-4 space-y-3">
        {row(
          "activities",
          <fieldset>
            <legend className="mb-2 font-semibold text-deep">{FIELD_LABELS.activities}</legend>
            {(Object.keys(product.activities) as Activity[]).map((activity) => (
              <label key={activity} className="flex cursor-pointer items-center gap-3 py-1">
                <input
                  type="checkbox"
                  className="size-5 accent-purple"
                  checked={draft.facts.activities.includes(activity)}
                  onChange={(event) => toggle(activity, event.target.checked)}
                />
                {product.activities[activity]!.label}
              </label>
            ))}
          </fieldset>,
        )}
        {draft.otherActivities.length > 0 && (
          <div className="rounded-button border-2 border-purple bg-mist p-4">
            <p className="font-semibold text-deep">Not on the list for this product</p>
            <ul className="mt-2 space-y-1">
              {draft.otherActivities.map((other) => (
                <li key={other} className="flex items-center justify-between gap-3">
                  <span>{other}</span>
                  <button
                    type="button"
                    className="link text-sm"
                    aria-label={`Remove ${other}`}
                    onClick={() =>
                      onChange({ ...draft, otherActivities: draft.otherActivities.filter((o) => o !== other) })
                    }
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {row(
          "employees",
          <>
            <label htmlFor="employees" className="mb-2 block font-semibold text-deep">
              {FIELD_LABELS.employees}
            </label>
            {numberInput("employees")}
          </>,
        )}
        {row(
          "revenue",
          <>
            <label htmlFor="revenue" className="mb-2 block font-semibold text-deep">
              {FIELD_LABELS.revenue} in euros
            </label>
            {numberInput("revenue")}
          </>,
        )}
        {row(
          "coverLimit",
          <>
            <label htmlFor="coverLimit" className="mb-2 block font-semibold text-deep">
              {FIELD_LABELS.coverLimit}
            </label>
            <select
              id="coverLimit"
              className="input"
              value={draft.facts.coverLimit}
              onChange={(event) => edit("coverLimit", { coverLimit: Number(event.target.value) })}
            >
              {product.coverLimits.map(({ amount }) => (
                <option key={amount} value={amount}>
                  {formatEuros(amount)}
                </option>
              ))}
            </select>
          </>,
        )}
      </div>
    </section>
  );
}
