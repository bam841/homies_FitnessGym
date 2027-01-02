# Implementation progress

## Stitch fidelity correction · 2027-01-02

Reopened the live Stitch project `8469608222035678128` and confirmed its latest canvas revision is still `2027-01-01T06:56:45.437420Z`: 12 labeled portals plus landing. Read the architecture PDF and release-check skill before editing. Existing working-tree changes were preserved.

Acceptance checks: reproduce the labeled reference composition at 1280px; retain working authentication, payments, bookings, inventory and scanning; contain horizontal scrolling at 390/768/1024/1440/1920; retain React/TypeScript/Tailwind and server-backed values. Functional and responsive checks pass; strict visual equivalence is not complete.

Corrections made:
- Extracted the original embedded overview photos into `public/images/stitch/`. Restored the three-card metrics row, reference column proportions, compact rail, category cards, inventory columns, filter buttons and restock rows.
- Matched portal wordmarks, header profile treatment, button typography and table header spacing. Added functional dashboard navigation search where no page-specific search exists.
- Combined the public trainer options and calendar into the same bordered panel; restored full-card trainer selection, compact month navigation and adjacent-month cells. Removed the nested duplicate availability popover.
- Restored member booking/training grouping, framed the real black-on-white QR, displayed remaining access days, and matched attendance-cell treatment. Retained the live rotating token and actual attendance.
- Restored inventory status columns and filters, finance metric ordering and signed amount colors, equipment card proportions/status borders, booking-detail fields, trainer card sizing and next-session column, scanner styling/search, and settings field grouping.
- Expanded screenshot-only equipment/member fixtures and corrected inventory fixture categories. Native captures and side-by-side comparisons now include the full page rather than truncating at the reference height.

Verification: `npm ci`, `npm run dev`, `npm run typecheck`, `npm run build`, `npm run test:database`, and `HOMIES_CHROMIUM_PATH=/tmp/chromium HOMIES_UI_STAGE=after npm run test:auth-browser` passed. Regenerated comparisons with `scripts/compare-ui.mjs`. Individually inspected all 12 final native portal captures, the overview comparison, public booking mobile and historical registration mobile. Automated overflow checks passed at all five widths. The existing bundle-size warning remains. Live `test:supabase` was not run: the required authorized disposable environment variables are absent. No remote data, migrations, or deployment were changed.

**Resume here — visual matching remains active:** Use `ui-verification/index.html` to inspect remaining differences. The directory still has fewer columns; admin-assisted booking/session assignment and global settings editing lack the current application contracts; dashboard budget/target and some member metrics differ; live records and control states change page heights. Do not describe the entire interface as a pixel-identical copy or advance the release gate. Resolve these gaps against the labeled references without inventing live financial/identity data or making prototype buttons appear functional.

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

## Frontend continuation — verification checkpoint

Added reusable portal loading skeletons across booking, member, coach, directory, check-in and overview views; scoped error feedback, hover transitions and reduced-motion handling. Improved member summary typography and welcome copy. Calendar availability failures now display an error; Escape and changing months close the session popover. Screenshot capture now replaces stale after.png on each run.

Typecheck, build, embedded database checks and the synthetic browser workflow passed. The browser run refreshed 12 portal captures at 390, 768, 1024, 1440 and 1920 px, with overflow assertions, and comparison images were regenerated. The member tablet screenshot was inspected in this continuation. This does not establish visual approval for all regenerated screenshots. The production bundle still emits the existing size warning.

Frontend remains incomplete: all screens need final individual visual review, fuller populated fixtures are needed for empty training/weekly schedule states, trainer day management remains below the calendar, and remaining page composition differences in UI_MAPPING.md are unresolved. Registration still lacks a latest reference. Live verification still depends on authorized Supabase access and the previously recorded unapplied-contract investigation. No backend or migration changes were made.

## Populated frontend preview follow-up

Added `scripts/fixtures/portal-preview.mjs`, imported exclusively by Playwright. Preview captures now contain three trainers, six member records with active/expiring/expired terms, pending and approved pass requests, four training requests including 12-session packages and completed/missed sessions, blocked days, booked weekly slots, multiple inventory products and six financial entries. Corrected preview financial categories to existing report contracts. Preview data is enabled only while capturing and then discarded; it never enters the app bundle. Screen filtering via HOMIES_UI_SCREENS avoids unrelated recaptures.

Inspected all 12 existing native Stitch comparisons and the historical registration reference. Corrected roster search placement, mobile roster column collapse, weekly time-column wrapping, trainer day-detail placement into the calendar popover, and registration split-panel proportions. Registration preserves Google-only authentication. Added historical registration to the screenshot inventory and gallery. The historical image asset is missing from its export; the app uses its existing licensed gym imagery.

Typecheck and build passed (existing bundle warning). Populated browser captures and workflow checks passed at 390/768/1024/1440/1920; targeted follow-up captures cover changed tables and report fixtures. Visually inspected the updated trainer desktop, directory mobile, schedule tablet and registration mobile screenshots. Full individual review of every refreshed viewport is still pending; do not mark frontend fully complete. Remaining presentation differences include overview imagery/metric composition, customer calendar as a separate panel, and simplified member visit/access metrics. Reference controls requiring unsupported backend contracts remain omitted. Live Supabase verification and hardware/email checks remain deferred.

### Active Stitch matching pass

Dashboard changes in this pass: admin overview hero and rail proportions, coach title/metric treatment, member summary cards and streak labels, member booking content moved into the left rail, coach date details nested in the calendar, portal wordmark corrected to MY FITNESS, and the member header scan prototype interaction added as an informational toggle that leaves attendance untouched. The synthetic browser suite is running against the member screen; visual comparison must be inspected before claiming completion.
