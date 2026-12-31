# Midterm: design

Date: 2026-12-31. Status: approved.

## Why

Insify customers in the Netherlands can cancel a policy online, but the contact page tells them to send a change by
WhatsApp or email. The German and French sites do the same. Midterm is a small, unofficial demo of self-service
mid-term changes that works across countries.

## The visitor's journey

1. Pick one of three sample businesses: Dutch, German or French.
2. Type a change in Dutch, German, French or English, or click an example.
3. See the proposed change beside the words it came from, and correct it if needed.
4. See the old price, the new price and the amount due for the rest of the term.
5. Confirm. The policy moves to a new version and the history panel shows what happened.

## Who decides

| Part | Job |
| --- | --- |
| Claude | Turns the message into structured fields, each with a quote. Nothing else |
| Core rules | Check quotes, do the arithmetic, accept or refer, set the price |
| Customer | Corrects and confirms. Nothing changes before that |

The server repeats every rule and price at confirmation. It never trusts a price or decision from the browser.

## Outcomes

- **Accept:** the price is shown and the customer can confirm. Cover changes from tomorrow.
- **Refer:** a rule needs a person. No price is shown. Sending it logs an event and leaves the policy unchanged.
- **Ask:** the message mentions a change without a usable value ("my revenue went up"). The field is highlighted.
- **No change:** the proposal equals the current policy. Nothing to confirm.

## One engine, one config per product

`packages/core` holds a single change engine. Each country and product is one typed config file: tax, fixed yearly
charges, cover limits, rates, activities and referral limits. The engine has no country-specific branches.

Real values, simplified: insurance tax of 21% (NL), 19% (DE) and 9% (FR), and the French flat charge of €8.50 per
contract per year from 1 January 2027. The flat charge is yearly, so a mid-term change does not charge it again.
Everything else (rates, limits, referral rules, businesses) is made up and labelled as such in the UI.

## Data

Supabase Postgres, reached only from the server with the secret key. Row level security is on with no policies.

- `policy_versions`: one row per confirmed change. Version 1 comes from the sample data in code.
- `policy_events`: append-only log.
- `ai_usage`: daily counters that cap AI calls.

One database function writes the version and its event together and rejects a stale base version.
The visitor's message is never stored. Each visitor has a random id in an http-only cookie that lasts one day.

## Failure behaviour

- Claude fails, refuses, times out or the daily cap is reached: the customer edits the same fields by hand.
- A quote is not in the message: that value is dropped and the field is marked as unclear.
- The policy changed in another tab: confirmation is refused and the page reloads the latest version.
- Supabase is not configured: local development uses memory. Production returns an error instead.

## Look

White background, green `#8CE75E`, deep purple `#2D1051`, purple `#6F3EAC`, text `#030A00`, borders `#E6E6E6`.
Cards have a 20px radius and buttons 8px. No Insify logo. A visible note says it is an unofficial demo.

## Tests

Only what would be costly to get wrong: pricing, accept/refer rules, and checks on what Claude returns.

## Out of scope

Renewals, cancellations, payments, documents, login, config editing, AWS.
