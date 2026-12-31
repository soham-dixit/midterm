import { products, type ProductConfig } from "@midterm/core";
import { formatCents, formatShortEuros } from "./format";

const rows: [string, (config: ProductConfig) => string][] = [
  ["Insurance tax", (c) => `${c.taxBps / 100}%`],
  [
    "Flat charge a year",
    (c) => c.fixedYearlyCharges.map((charge) => formatCents(charge.cents)).join(", ") || "None",
  ],
  ["Cover limits", (c) => c.coverLimits.map((l) => formatShortEuros(l.amount)).join(", ")],
  ["Refers above, employees", (c) => String(c.referAbove.employees)],
  ["Refers above, revenue", (c) => formatShortEuros(c.referAbove.revenue)],
];

export function CountryTable() {
  return (
    <section className="mt-16" aria-labelledby="countries-heading">
      <h2 id="countries-heading" className="text-3xl">
        What differs by country
      </h2>
      <div className="mt-4 overflow-x-auto rounded-card border border-line">
        <table className="w-full text-left text-sm">
          <caption className="caption-bottom border-t border-line px-4 py-3 text-left text-purple">
            Each column is one config file. The engine is the same.
          </caption>
          <thead>
            <tr>
              <td />
              {products.map((product) => (
                <th key={product.id} scope="col" className="px-2 py-3 font-semibold text-deep sm:px-4">
                  {product.countryName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label} className="border-t border-line align-top">
                <th scope="row" className="px-2 py-3 font-semibold sm:px-4">
                  {label}
                </th>
                {products.map((product) => (
                  <td key={product.id} className="px-2 py-3 sm:px-4">
                    {value(product)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
