# Household

Household management PWA for Mark and Andi: insurance renewals, bills, home works (quotes, deposits, payments), suppliers and tradesmen, warranties, documents and reminders.

Stack matches the Holiday Planner: React, Vite, Tailwind, PWA, Supabase, Netlify.

- Supabase project: "Household Management" (`nknlyiwllrdoqquhovcw`, eu-west-1)
- Data is shared by one household; row-level security restricts every table to its members.

## Run locally

```
npm install
copy .env.example .env     (then fill in VITE_SUPABASE_ANON_KEY)
npm run dev
```

## Scripts

- `npm run dev`: local dev server
- `npm run build`: type-check and production build
- `npm run lint`: oxlint

## Current screens

- Home: everything due in the next 90 days (renewals, warranties, payments, expiries, reminders) and project spend against budget
- Projects: list, with a link to each project's jobs
- Jobs: list with filters, new job form, and a job page covering quotes (accept or reject), variations, payment schedule (deposit, stages, final), payments made and totals (quoted, contract, paid, outstanding)
- Policies: insurance policies with premium, excess, renewal date, annual cost total, and a Renewed button that rolls the renewal date on a year (and optionally updates the premium)
- Bills: bills and subscriptions with amount, frequency, contract end date, and monthly and yearly totals
- Suppliers: directory with add form

## Schema changes

Same workflow as the Holiday Planner: back up first, apply a migration file, then regenerate `src/lib/database.types.ts` and `supabase/schema.sql`.

## Deploy

GitHub to Netlify continuous deployment. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Netlify environment variables. Both are required at build time: without them the app throws on start and the build silently drops most of the code.
