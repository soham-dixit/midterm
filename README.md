# Midterm

An unofficial demo of self-service mid-term policy changes for small businesses in the Netherlands, Germany and France.
You write what changed in your own language, check the proposed change, see the price and confirm.

Live demo: https://midterm-demo-sigma.vercel.app

## Who decides

| Part       | Job                                                                             |
| ---------- | ------------------------------------------------------------------------------- |
| Claude     | Turns the message into structured fields, each with a quote. Nothing else.      |
| Core rules | Check quotes, do the arithmetic, accept or refer, set the price.                |
| Customer   | Corrects and confirms. Nothing changes before that.                             |

The server repeats every rule and price at confirmation. It never trusts a price or decision from the browser.

## Layout

- `packages/core`: pure domain logic (pricing, rules, checks on what Claude returns). Start here.
- `apps/web`: Next.js page and API routes.
- `supabase/migrations`: tables and the two database functions.

## Add a country

1. Add one config file in `packages/core/src/products` and list it in `index.ts`.
2. Add its country code and any new activity keys in `types.ts`.
3. Add a sample business in `samples.ts`. The engine does not change.

## Run

Needs Node 22 or newer.

    npm install
    npm run dev

Without keys it uses an in-memory store and you fill in changes by hand. To read messages and keep data, copy
`.env.example` to `apps/web/.env.local`, fill it in and apply the migration to a Supabase project.

## Test

    npm test
    npm run typecheck

## Deploy

On Vercel, set the root directory to `apps/web` and the region to `fra1`, and add the variables from `.env.example`.
Production needs Supabase.

## Demo limits

- Sample businesses. Rates, limits and referral rules are made up.
- No login: a cookie keeps your changes apart for one day.
- AI reads are capped per visitor and per day. Your message is not stored.
- No renewals, cancellations, payments or documents.

## Tax sources

- https://business.gov.nl/regulations/insurance-premium-tax/
- https://sovos.com/en-gb/blog/trr/france-insurance-premium-tax/
