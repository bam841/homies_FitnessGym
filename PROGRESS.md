# Implementation progress

**Last phase verified with automated staging tests:** 2, passes and check-ins. **QA follow-up:** live customer trainer booking and monthly eligibility changes are on staging. Inventory and finance milestones remain queued.

Phase 1 adds Google-only sign-in, preserves booking links through OAuth, and separates customer, member, coach, staff, and owner records. Only explicitly provisioned admins reach owner operations. The owner is provisioned by verifying the linked Google identity and assigning its UUID in the database. In the app, operational screens still use prototype data.

## Verification

- Verified the Stitch landing page at `http://localhost:5173` in Chromium at 393, 768, and 1280 pixels after stopping a duplicate Vite process. The page, hero slider, and Create Account navigation loaded without JavaScript errors or horizontal overflow. The mobile menu also passed. `npm ci`, typecheck, build, and embedded database tests passed. The build still reports the bundle size warning. No disposable Supabase environment was used for this local check.
- Passed `npm run test:database` in embedded PostgreSQL. It applies both migrations and the seed, checks explicit owner assignment, and exercises guest, customer, member, coach, staff, and admin permissions with simulated Supabase identities.
- Passed mobile Playwright Google PKCE, rejected consent, booking return links, account navigation and sign-out with stubbed Supabase responses.
- Applied migrations `20261231000000` and `20261231001000` and the catalog seed to the owner-authorized staging project. Passed the direct Supabase API role and permission suite with synthetic accounts. The first run caught a bad test projection for tables keyed by `user_id`. The corrected test passed without changing RLS.
- Verified that staging has Google enabled, uses `http://localhost:5173` as Site URL, and sends Google to the expected staging Auth callback. The request reached Google’s sign-in page successfully. The dashboard Redirect URLs list was empty at inspection. The owner needs to add `http://localhost:5173/login` and complete Google sign-in from the local app.
- Real Google sign-in succeeded in staging. The owner confirmed the corrected address `homiesfitness37@gmail.com`. Provisioning succeeded and the staging account resolver returned admin. The mobile Playwright route suite verified that an admin result redirects to `/admin`.
- Phase 1 is verified on staging. The Google account `homiesfitness37@gmail.com` resolves as admin and routes through the tested admin redirect to `/admin`.

## Phase 2 acceptance and handoff

- A verified customer can submit a daily-pass, monthly-pass, or annual-membership request. Annual membership is optional and separate from gym access.
- Only the owner can verify in-person payment. A retried approval creates one entitlement and one finance entry. Paying annual dues creates the official membership without granting gym entry.
- A monthly expiry uses Manila calendar boundaries and preserves the original renewal day across February. Day passes expire at the next Manila midnight. Concurrent repeat scans count once on each valid Manila date.
- Only official members with gym access receive a rotating QR. Non-members with daily access can be checked in by authorized lookup.
- Applied migration `20261231003000` to staging. The direct suite verified cash approvals, concurrent approval replay, ledger uniqueness, early renewals, valid and invalid QR scans, concurrent re-entry, and five-day reminder selection and deduplication. It cleaned up its synthetic fixtures.
- Embedded database tests covered Manila midnight and month-end/leap-year date math. Playwright passed mobile sign-in, pass requests, QR display, camera permission denial, and keyboard scanner fallback with stubbed Supabase responses. The production build passed and reported a bundle-size warning.
- **QA still open:** Try a real camera and any front-desk scanner hardware. The five-day reminder queue and sender are implemented, but actual email delivery and hourly scheduling await sender credentials and setup. No staging email was sent.
- The QA follow-up keeps the Stitch landing page public at `/`, adds a visible Create Account button, and sends signed-out booking visitors to `/register`. After Google authentication, the app resumes the original booking URL and its selections. Playwright verified the header at mobile and desktop widths, the registration flow, and retrying cancelled Google consent with simulated provider responses.
- Applied `20261231004000` and `20261231005000` on staging. Customers and official members can book monthly passes and personal training. The original pass and trainer cards use server-backed prices and availability. Staging tests passed for different-start overlap protection, 12-session bookings, coach rejection, expiry and slot reuse, both approval roles, and duplicate payment protection. The browser suite verified a non-member's monthly and trainer requests on the same screen using simulated responses.
- **Next unfinished task:** Owner QA on `/book`, `/admin/bookings`, and the coach account. Link real coach Google identities to their roster records for coach approval. The notification runner awaits a verified sender and a schedule. The staging-connected local app is available at `http://localhost:5173` when Vite is running.

## Approved rules for following phases

- **Passes and check-in:** The ₱1,000 annual membership grants club perks such as lockers and special occasions. Any registered customer can buy daily or monthly access and book personal training. The owner approves paid requests after receiving payment in person. Daily access expires at the following Manila midnight. Month-end renewals preserve the original day. Members get an hourly rotating QR and eligible non-members use front-desk lookup. Re-entry is allowed with one attendance visit recorded per day. Send one expiry reminder five days before monthly and annual expiry.
- **Scheduling:** Sessions last two hours and end by 8 PM. Coaches manage unavailable dates and accept or reject the whole request. Customers select all 12 slots up front for packages. Both coach and owner payment approval must arrive within the same one-hour hold. Reject or expire the whole request and release slots together.
- **Inventory and finance:** Keep payment and sale transactions idempotent. The owner alone adjusts counts and processes returns.
- **Release:** Later gates include mobile check-in with camera denial and scanner fallback, query and transaction races, Manila-midnight checks, k6 on staging, monitoring, isolated restore, and rollback. Those gates have not run.
