# Weinsommelie

Next.js starter app for the RHODOS Cottbus pilot. The app reads restaurant, dish, wine and human-verified pairing data from Supabase.

## Local development

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable/anon key.
3. Run `npm install` then `npm run dev`.
4. Open http://localhost:3000.

## Supabase setup

The database schema and seed data were inserted separately. Run `supabase/rls-policies.sql` in the Supabase SQL Editor to enable safe public read-only access for the customer app. Do not put a Supabase `service_role` key in this app or in GitHub.

## Deploy

Import this GitHub repository into Vercel, then add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables before deploying.

The first version shows the menu and wines. Pairings remain hidden until a human has reviewed and approved them.
