# pull👙 — HOOKUP • CONNECT • FUN

An international adult connection platform in development.

## Product direction
- Adults 18+ only, with robust age assurance required before member access.
- Worldwide discovery with country and city-level controls; no public precise location.
- Clear intentions, mutual interest, privacy, consent and safer conversations.
- Initial market focus: United States, United Kingdom, Canada and Europe, with other regions subject to local law and platform requirements.

## Current repository
- Next.js 15.5.29, React 18, TypeScript and Tailwind CSS foundation.
- Responsive landing page and draft safety, privacy and terms pages.
- Real Supabase email/password registration, email confirmation callback, sign-in and password recovery are implemented for private testing.
- Supabase session refresh is handled by Next.js middleware; signed-in accounts land in a pending setup state.
- Discovery and profile-builder previews using fictional sample profiles only.
- Member discovery, real member profiles, messaging, matching, age assurance and payments are not active yet.

## Development principles
1. Never admit minors; age assurance must be implemented and reviewed before launch.
2. Build blocking, reporting, moderation, anti-scam controls and abuse rate limits into the product.
3. Minimise personal data, protect it in transit and at rest, and provide deletion/export controls.
4. Review applicable privacy, consumer, dating-service and app-store rules in every launch market.
5. Confirm payment-provider acceptance before implementing subscriptions.

## Run locally
```bash
npm install
npm run dev
```

This repository is a development preview, not a live dating service. All sample profiles are fictional.

## Database foundation (connection configured; database not validated)
- The deployed diagnostic endpoint at `/api/health/supabase` returned `configured: true` and `connected: true`, confirming the deployed app can reach Supabase Auth settings with the configured public key.
- This does not verify database connectivity, migration application, RLS, authentication flows or production security.

- Initial Supabase SQL schema: `supabase/migrations/0001_initial_schema.sql`.
- Environment variable names are documented in `.env.example`; copy it to `.env.local` only in a private development environment and fill values from your own project.
- The migration is a starting point for review, not a production-ready security certification. Apply it only to a test Supabase project after a qualified security review.
- Age verification must be performed by a trusted server-side provider integration. Never accept a client-supplied verified flag or store identity-document images in the profile database.
- Do not expose a Supabase service-role key in browser code or commit real secrets.
- Privacy settings at `/settings` are a local preview only and do not persist preferences.
