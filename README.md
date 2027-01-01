# homies_FitnessGym

Homies Fitness Gym — commercial gym landing page and club operations dashboard built with Vite, React, TypeScript, and Tailwind CSS from Google Stitch designs.

## Application

- The public site includes the gym overview and coach profiles. Customers sign in to open `/book`.
- Supabase Auth provides Google sign-in at `/login`. Customer accounts open at `/member/pass` and owner operations at `/admin`.
- Live operations migrate by phase. See [PROGRESS.md](PROGRESS.md) for the current state and acceptance checks.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — Build for production
- `npm run preview` — Preview the production build


## Supabase development

Use the local Supabase CLI stack or an authorized disposable project. Copy `.env.example` to `.env.local` and set the URL and publishable key. The legacy anon key also works through `VITE_SUPABASE_ANON_KEY`.

Configure a Google Web OAuth client with the project's Supabase Auth callback URL. On hosted Supabase, enable Google as the app sign-in provider and disable unused providers. Set the app origin as the Site URL and allow its exact `/login` redirect. Local Supabase reads `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET` from the environment. Keep the OAuth secret and service key outside Vite and version control.

For a new local stack, `supabase start` loads the migrations and seed. Use the normal Supabase migration workflow on an existing disposable project. The seed uses prototype rates and coach profiles.

- `npm run test:database` checks migrations and permissions in embedded PostgreSQL.
- `npm run test:auth-browser` exercises the Google callback, account routing, and booking deep links with simulated Supabase responses. Install Chromium with `npx playwright install chromium`.
- `npm run test:supabase` exercises actual Supabase API permissions using synthetic email/password fixtures. Enable the email provider in the disposable project for that runner. Supply `SUPABASE_TEST_URL`, `SUPABASE_TEST_PUBLIC_KEY`, `SUPABASE_TEST_SERVICE_KEY`, and `SUPABASE_TEST_DISPOSABLE=yes` through the test environment. Verify real Google sign-in separately with the provider configured.

### First gym admin

Sign in to the app as `homiesfitness37@gmail.com` using Google. From an authorized SQL editor, run `select private.provision_gym_owner();`. It checks the linked, verified Google identity and writes the admin assignment. Sign out and back in to load the new role. For a coach, link the coach row's `user_id` to the verified coach account UUID through trusted project administration.

## Phase 2 QA

- Customers use `/book` to request daily or monthly access, annual member perks, or personal training. They can view requests, access, and check-ins at `/member/pass`.
- Coaches review and respond from their account. The owner verifies in-person payment at `/admin/bookings`. Official members appear at `/admin/members`.
- The owner or designated staff use `/admin/check-ins` for camera scanning, a keyboard scanner, or an account email.
- Run `npm run test:passes-supabase` with the same disposable staging variables as the role suite. It uses synthetic users to verify payment, access, check-ins, and training reservations without sending mail.
- The expiry and coach request email runner is `npm run send:expiry-reminders`. Schedule it every few minutes after configuring a verified sender so coach notifications arrive during the one-hour hold. Keep `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `RESEND_API_KEY`, `HOMIES_REMINDER_FROM`, and `HOMIES_APP_URL` in the runner's server-side environment. The staging QA environment has no active mail schedule.

## Revised workflow staging handoff

1. Confirm the staging project and its six existing migration versions. Take a backup and verify an isolated restore before applying new migrations. Preserve existing account IDs, historical data and Auth configuration.
2. Review and apply the eight `20270101…` migrations in filename order through the normal staging migration workflow. The first migration tightens operator access. Deploy the matching client in the same maintenance window because the revised scanner, catalogs and reports use the new RPCs. Keep a copy of the pre-migration application and record a forward-fix or restore procedure before rollout.
3. Use a disposable environment with synthetic records for `npm run test:supabase` and `npm run test:passes-supabase`. Run `npm run test:database`, `npm run test:reminders`, and `npm run test:auth-browser` locally. The browser suite stubs Supabase and never sends customer emails.
4. Verify the existing owner’s Google sign-in and provision approved coach identities through the developer-managed roster. Confirm the app’s HTTPS URL, Google OAuth callback, Google-only provider configuration and Supabase redirect allowlist before using actual devices. Keep synthetic password fixtures confined to the disposable API test environment.
5. Enter the real product catalog and equipment list through the owner portal. Confirm the weekly reporting boundary and staffing for the 05:45 PT-only entry window.
6. Configure the verified sender and server-only runner variables, including `HOMIES_APP_URL`, before scheduling `npm run send:expiry-reminders`. Run staging delivery with synthetic recipients before enabling real delivery.
7. Rehearse rollback, verify monitoring, run multi-connection load and final-unit contention checks, and physically test entry and checkout. Obtain launch approval before production deployment.
