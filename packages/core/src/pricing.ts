import { daysBetween } from "./dates";
import type { Facts, MidTermCharge, ProductConfig, Term, YearlyPrice } from "./types";

/** Rounds half away from zero, so a refund is the exact mirror of a charge. */
const round = (value: number) => Math.sign(value) * Math.round(Math.abs(value)) || 0;

const taxOn = (config: ProductConfig, net: number) => round((net * config.taxBps) / 10_000);

export function yearlyPrice(config: ProductConfig, facts: Facts): YearlyPrice {
  const activityCents = facts.activities.reduce((sum, activity) => {
    const rule = config.activities[activity];
    return sum + (rule?.kind === "rated" ? rule.yearlyCents : 0);
  }, 0);
  const subtotal =
    config.baseCents +
    activityCents +
    facts.employees * config.employeeCents +
    Math.ceil(facts.revenue / 10_000) * config.revenueCentsPer10k;
  const limit = config.coverLimits.find((l) => l.amount === facts.coverLimit);
  if (!limit) throw new Error(`Cover limit ${facts.coverLimit} is not offered by ${config.id}`);

  const net = round((subtotal * limit.factorBps) / 10_000);
  const tax = taxOn(config, net);
  const fixed = config.fixedYearlyCharges.reduce((sum, charge) => sum + charge.cents, 0);
  return { net, tax, fixed, total: net + tax + fixed };
}

/** Pro rata difference for the rest of the term. Fixed charges are yearly, so they are not charged again. */
export function midTermCharge(
  config: ProductConfig,
  from: Facts,
  to: Facts,
  term: Term,
  effective: string,
): MidTermCharge {
  const daysLeft = daysBetween(effective, term.end);
  const daysInTerm = daysBetween(term.start, term.end);
  const yearlyDifference = yearlyPrice(config, to).net - yearlyPrice(config, from).net;
  const net = round((yearlyDifference * daysLeft) / daysInTerm);
  const tax = taxOn(config, net);
  return { net, tax, total: net + tax, daysLeft, daysInTerm };
}
