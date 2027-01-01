# Implementation progress

## UI reconstruction · latest Stitch revision

Retrieved project 8469608222035678128 updated 2027-01-01T06:56:45Z. Cached the 12 portal HTML references and rendered reference PNGs. Preserved prior exported references. UI_MAPPING.md records actual screen IDs, routes, sections and evidence.

- UI-0 completed reference inventory and mapping. Registration is absent from the latest canvas.
- UI-1 scoped table typography, shell spacing and portal controls. Landing components, tokens and assets were preserved.
- UI-2 restored admin pass pricing, details, summary and coach availability alongside existing payment review tables. API errors remain visible.
- UI-3 added detailed calendar cells, a session popover, weekly schedule and structured training request tables.
- UI-4 restored customer booking width, card grids, header navigation and calendar popover.
- UI-5 restored member summary metrics and two-column QR, bookings, notices, attendance, calendar and history.
- UI-6 separated coach clients and incoming requests, retaining existing approval and attendance mutations.
- UI-7 added directory filter tabs and roster count and adjusted scanner/result proportions.
- UI-8 retained inventory POS/restock, product controls and equipment repair flows while aligning ledger columns.
- UI-9 restored overview columns, category imagery, restock queue, financial stream metrics and settings field layout.
- UI-10 captured all 12 mapped portals at 390, 768, 1024, 1440 and 1920 px with contained scrolling checks. Typecheck, build, embedded database and synthetic browser workflows passed. Screens were visually reviewed with adaptations, and remaining fidelity differences are recorded in UI_MAPPING.md. Landing PNGs matched byte for byte at 390, 768 and 1440 px. Registration has no latest reference and remains visually unverified.

The live ledger diagnostic is blocked by the Supabase connector OAuth refresh failure. The query requires prepared pass-term migration columns. The migration remains unapplied by this UI run. Native comparisons and responsive evidence are under ui-verification. Customer booking's earlier baseline is retained with its viewport provenance.

### Member streak mascot follow-up

Matched the mascot shown on the latest USER_02 Stitch screen in the current Gym Streak card. It is keyboard and touch interactive, celebrates visually only, and respects reduced-motion preferences. The synthetic browser workflow verified Enter activation and saved the activated state at `ui-verification/user/USER_02_Member_Dashboard/mascot-celebrating.png`; the refreshed page and side-by-side comparison are alongside it. `npm run typecheck` and the synthetic auth/browser workflow passed. Attendance and streak remain server sourced and unchanged by the mascot.

## Revised implementation · local work

Phase numbers below follow `homies-brief/Homies-Stitch-Plan.md`. The staging evidence further down refers to the original phase sequence.

| Phase | Local result |
| --- | --- |
| 1 · Visual foundation | Captured full-page Chromium landing baselines at 390, 768, and 1440 px. Before/after PNGs matched byte for byte. Updated the scoped admin shell and reviewed the pass review and scanner screenshots. |
| 2 · Accounts | Preserved Google PKCE, booking return, and the existing identity tables. Removed legacy staff operational access in the route and database. Embedded role fixtures and browser redirects passed. |
| 3 · Passes | Added the student annual rate, one-hour cash deadline, decline and expiry states, timestamped renewal terms, and transaction audit. Embedded checks covered expired confirmation, replay, and ledger uniqueness. |
| 4–5 · Scheduling and PT | Added fixed two-hour starts, live calendar availability, cross-coach overlap checks, shared PT rates, assigned-client summaries, and final session attendance. Embedded checks covered date blocks, adjacency, 11-slot rejection, and attendance replay. |
| 6 · Visits | Added single-use rotating QR, owner entry and checkout, PT-only windows, and distinct-day attendance. Embedded checks covered the 07:44, 07:45, and 10:00 PT boundaries and checkout replay. Browser checks covered camera denial and QR scanner input. |
| 7 · Reminders | Added one- and three-day expiry messages with renewal suppression. Embedded queue and synthetic provider tests passed, including rejection, retry, and acknowledgment. |
| 8–9 · Inventory and equipment | Replaced operational prototypes with owner cash sales, traceable restocks, threshold alerts, equipment notices, and explicit repair expenses. Embedded checks verified insufficient stock, replay, and zero automatic repair cost. |
| 10 · Reports | Connected overview and period totals to Supabase. Owner-only reports, PDF and Excel exports, and expense entry use the same cash ledger. Embedded totals and synthetic browser file checks passed. |
| 11 · Release checks | Locally rehearsed the six original migrations plus eight additive migrations with a legacy attendance fixture. Typecheck, build, database tests, synthetic reminder tests, and browser workflow checks passed. The build continues to emit a large-chunk warning. |

Browser screenshots are under `/tmp/homies-revised-visual/`. No remote migrations, real emails, or release actions were performed.

**Resume here:** Rehearse staging migration and rollback using the README handoff. Live Supabase API tests against an authorized disposable stack, physical scanning, real coach OAuth, sender setup, catalog and equipment data, load races, monitoring, and production approval remain open.

## Historical work and staging evidence

**Last original phase verified on staging:** 2, passes and check-ins. **QA follow-up:** live customer trainer booking and monthly eligibility changes are on staging. Inventory and finance milestones remain queued.

Phase 1 adds Google-only sign-in, preserves booking links through OAuth, and separates customer, member, coach, staff, and owner records. Only explicitly provisioned admins reach owner operations. The owner is provisioned by verifying the linked Google identity and assigning its UUID in the database. In the app, operational screens still use prototype data.

## Stitch interface update

Reviewed all 14 screens in the [Stitch project](https://stitch.google.com/projects/8469608222035678128). The React update covers Google account registration, the member and coach portals, customer pass and trainer booking, owner payment review, the owner’s trainer schedule at `/admin/trainers`, and front-desk check-in history. The shared dashboard now uses the signed-in operator’s name. The UI uses the Homies design tokens, live catalog data, and Manila dates. Design elements that require new workflows, including walk-in assignment and coach session completion, are deferred to planning.

Acceptance checks and results:

- Registration, customer booking, both portals, the owner trainer schedule, owner payment review, and check-in fit at 320, 393, 768, and 1280 pixels. The existing landing header check passed at 320, 393, 1024, and 1280 pixels.
- Playwright with stubbed Supabase responses verified Google OAuth return links, pass requests and payment confirmation, calendar navigation and trainer slot selection, coach date blocking, member QR and weekly attendance, role redirects, and check-in history, camera denial, and scanner fallback.
- `npm ci`, local Vite startup, `npm run typecheck`, `npm run build`, and `npm run test:database` passed. The build reports the existing bundle-size warning. The live Supabase permission suite requires an authorized disposable project and its test credentials. Browser checks used synthetic data.

**Previous handoff:** Review the Stitch-based interface before revised implementation. Owner QA on real booking and coach accounts and the hardware and reminder checks below remain open. Later implementation phases remain queued.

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
