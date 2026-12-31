# Implementation progress

**Last verified phase:** 1 on staging. **Active phase:** 2, passes and check-ins.

Phase 1 adds Google-only sign-in, preserves booking links through OAuth, and separates customer, member, coach, staff, and owner records. Only explicitly provisioned admins reach owner operations. The owner is provisioned by verifying the linked Google identity and assigning its UUID in the database. In the app, operational screens still use prototype data.

## Verification

- Passed `npm run test:database` in embedded PostgreSQL. It applies both migrations and the seed, checks explicit owner assignment, and exercises guest, customer, member, coach, staff, and admin permissions with simulated Supabase identities.
- Passed mobile Playwright Google PKCE, rejected consent, booking return links, account navigation and sign-out with stubbed Supabase responses.
- Applied migrations `20261231000000` and `20261231001000` and the catalog seed to the owner-authorized staging project. Passed the direct Supabase API role and permission suite with synthetic accounts. The first run caught a bad test projection for tables keyed by `user_id`. The corrected test passed without changing RLS.
- Verified that staging has Google enabled, uses `http://localhost:5173` as Site URL, and sends Google to the expected staging Auth callback. The request reached Google’s sign-in page successfully. The dashboard Redirect URLs list was empty at inspection. The owner needs to add `http://localhost:5173/login` and complete Google sign-in from the local app.
- Real Google sign-in succeeded in staging. The owner confirmed the corrected address `homiesfitness37@gmail.com`. Provisioning succeeded and the staging account resolver returned admin. The mobile Playwright route suite verified that an admin result redirects to `/admin`.
- **Next unfinished task:** Complete Phase 2 implementation and run the staging database and browser acceptance tests.

## Phase 2 acceptance to run after the auth gate

- A verified customer can submit a pending daily-pass or annual-membership request. They cannot buy a monthly pass until their annual membership is effective.
- Only the owner can verify in-person payment. A retried approval creates one entitlement and one finance entry. Paying annual dues creates the official membership without granting gym entry.
- A monthly expiry uses Manila calendar boundaries and preserves the original renewal day across February. Day passes expire at the next Manila midnight. Concurrent repeat scans count once on each valid Manila date.
- Only official members with gym access receive a rotating QR. Non-members with daily access can be checked in by authorized lookup. Exercise mobile check-in and camera denial with Playwright, and record hardware verification separately.

## Approved rules for following phases

- **Passes and check-in:** The ₱1,000 annual membership creates an official member and grants no gym access. Non-members can buy only a daily pass. The owner approves paid requests after receiving payment in person. Daily access expires at the following Manila midnight. Month-end renewals preserve the original day. Members get an hourly rotating QR and eligible non-members use front-desk lookup. Re-entry is allowed with one attendance visit recorded per day. Send one expiry reminder five days before monthly and annual expiry.
- **Scheduling:** Sessions last two hours and end by 8 PM. Coaches manage unavailable dates and accept or reject the whole request. Customers select all 12 slots up front for packages. Both coach and owner payment approval must arrive within the same one-hour hold. Reject or expire the whole request and release slots together.
- **Inventory and finance:** Keep payment and sale transactions idempotent. The owner alone adjusts counts and processes returns.
- **Release:** Later gates include mobile check-in with camera denial and scanner fallback, query and transaction races, Manila-midnight checks, k6 on staging, monitoring, isolated restore, and rollback. Those gates have not run.
