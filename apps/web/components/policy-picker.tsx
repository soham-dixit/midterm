import { getProduct } from "@midterm/core";
import type { PolicyState } from "@/lib/policy-state";
import { formatMonthly } from "./format";

interface Props {
  policies: PolicyState[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function PolicyPicker({ policies, selectedId, onSelect }: Props) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold text-deep">Pick a sample business</legend>
      <div className="grid gap-3 md:grid-cols-3">
        {policies.map((policy) => {
          const product = getProduct(policy.productId);
          const selected = policy.id === selectedId;
          return (
            <label
              key={policy.id}
              className={`cursor-pointer rounded-card border-2 p-5 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-purple ${
                selected ? "border-green" : "border-line hover:border-purple"
              }`}
            >
              <input
                type="radio"
                name="policy"
                className="sr-only"
                checked={selected}
                onChange={() => onSelect(policy.id)}
              />
              <span className="flex items-start justify-between gap-2">
                <span className="font-heading text-2xl font-bold text-deep">{policy.business}</span>
                {selected && <span className="rounded-button bg-green px-2 py-0.5 text-xs font-semibold">Selected</span>}
              </span>
              <span className="block text-sm">
                {policy.place}, {product.countryName}
              </span>
              <span className="mt-3 block text-sm text-purple">
                <span lang={product.country.toLowerCase()}>{product.productName}</span>
                <span className="block">{product.englishName}</span>
              </span>
              <span className="mt-3 block font-semibold">{formatMonthly(policy.price.total)} a month</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
