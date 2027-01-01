# Homies Fitness Gym | Codex implementation plan

**Single branch · January 1, 2027 · Planning handoff**

Preserve the finished landing page and existing Supabase owner account. Redesign the rest of the application using the approved Stitch look. Build complete workflows one phase at a time, including database changes, permissions, UI and tests.

The owner reports a recently pushed repository, existing Supabase migrations and test data. The latest commit, deployed schema and working features have not been independently verified. Start with an audit. Never assume an empty database.

## How to start

Extract the included `homies-brief/` folder beside the project's existing `AGENTS.md`. Keep the folder local. No existing repository file needs to be replaced. For the first run, paste this into Codex from the repository root.

> Run phase 0 only from homies-brief/Homies-Stitch-Plan.md. Follow repository instructions. Work read-only. Return the short gap table and the first actionable phase. Preserve the current landing page and existing Supabase owner identity. Do not reset, deploy, migrate or change any account.

When the audit is complete and you are ready to implement, use this prompt.

> Follow homies-brief/Homies-Stitch-Plan.md and the repository instructions. Implement the next incomplete phase locally. Read only its relevant rules, backend notes and Stitch references. Reuse verified code and tests. Run the phase checks, fix failures, and record evidence and the next step in PROGRESS.md. Continue through independent phases that pass. Skip blocked work and state what remains. Keep remote writes and deployment outside this run. Summarize changes, checks and blockers briefly.

## Source order and context budget

1. Use the confirmed business decisions in `RULES.md` over prototype content. Follow current project instructions and preserve the React, TypeScript, Vite, Tailwind and Supabase stack.
2. Consult `UI.md` for the screen map and matching criteria. Use one relevant reference in `screens/` at a time. Preserve the visual hierarchy while removing mock-only or prohibited controls. Check for newer approved local Stitch assets.
3. Use `DATA.md` for implementation options and edge cases. Derive migrations from real gaps in the checkout. Keep existing migration history and working implementations. Avoid re-reading the entire export, past chat or architecture PDF for every phase.
4. Use existing progress records. Map this sequence to any old numbering explicitly. Record phase, tests run, pass/fail, unverified dependencies and next action in a few lines.

## Phase 0 · Compare before changing anything

Inspect the current branch, commit, local changes, project commands, existing instructions, routes, design notes, tests and Supabase migration history. Compare deployed state read-only only if authorized and available. Keep local, deployed and unknown states separate. Verify the owner linkage privately without printing the address, tokens or personal records.

Return a compact table with phase, current implementation, file evidence, gap and next check. Identify the landing route and shared files that could change its appearance. Flag conflicting instructions or missing references. Do not reset Supabase or replace an existing admin.

## Delivery phases

| Phase | Work to deliver | Passing check |
|---|---|---|
| 1 · Visual foundation | Capture landing baselines. Scope portal styles, layout, buttons, tables, status, dialogs and navigation. Use one real dashboard screen as the reference. | Compare mobile, tablet and desktop screenshots. The landing page and public links remain unchanged. |
| 2 · Accounts | Google-only sign-in, booking return path and verified member, coach and owner permissions. Preserve the existing owner. | Guest can browse. Booking requires Google and returns to the original action. A returning coach or owner keeps their role. No admin trainer creation or price editor. |
| 3 · Passes and payments | Shared rates, membership requests, cash confirmation, early renewal, club benefits and member directory. | Exercise approval just before and at the one-hour deadline, repeated confirmation, Dec 29 to Jan 29, leap years and a club-only account with no general access. |
| 4 · Coach calendar | Shared availability, two-hour windows, whole-date blocks and one-hour holds. | A blocked date disappears from both booking calendars. Two competing clients cannot take one slot. Adjacent sessions work. Expired holds free the slot immediately. |
| 5 · PT and approvals | Single or 12 slots with one coach. One schedule decision, then admin confirms cash within the original hour. Record attendance. | Reject 11 selections and conflicts without partial holds. If the coach accepts at minute 59, only one minute remains. A missed session consumes one credit. No refund, cancellation or rebooking. |
| 6 · QR and member dashboard | Rotating QR, admin scan in/out, PT-only access, visit history and streaks. | For an 08:00–10:00 PT session with no pass, deny 07:44, allow 07:45, deny a new entry at 10:00. Permit checkout. Two valid visits on one day add one streak day. Reject old QR values. |
| 7 · Email | Send expiry reminders three days and one day in advance, excluding daily passes. | Capture both messages in tests, retry safely and suppress old reminders after early renewal. Use no real recipients in tests. |
| 8 · Inventory and POS | Products, stock movements, restock, low-stock alerts and cash sales. | A sale decreases stock and posts revenue once. Two buyers for the final unit produce one sale. Restocking clears the alert. |
| 9 · Equipment and costs | Machine status, member notices and manual expense entry. | Maintenance creates a notice with zero automatic cost. One entered repair posts once. Restoring equipment removes the notice. |
| 10 · Owner reports | Admin overview, expenses, cash revenue, daily through yearly filters, PDF and Excel exports. | Reconcile the same test ledger across dashboard and both exports. Other users cannot access reports. |
| 11 · Release checks | Run existing checks, migration rehearsals with synthetic data and cross-portal flows. Recheck the public landing page and owner identity. | Document tested commit, actual results, outstanding dependencies, migration order and recovery procedure. No production changes in the local run. |

## Decisions that supersede the prototypes

- Regular/student rates in PHP are 250/200 daily, 1,699/1,399 monthly and 1,000/850 annual perks. Annual perks include locker use and grant no general gym entry. No weekly pass or student ID check.
- PT costs ₱300 for one session or ₱2,000 for 12. All 12 times must be selected with one coach up front. No separate package expiry. Allow PT-only entry 15 minutes early until the session ends.
- Only the existing owner/admin handles cash and views financial reports. Cash is paid in person. No online payments, price editing, manual check-in, separate receptionist, trainer commissions or downloadable receipts in this release.
- Use Asia/Manila. General opening hours are 06:00–22:00. Monthly access uses calendar months. Reminders follow the current expiry after renewal.

## Working assumptions to verify before launch

- Use eight adjacent two-hour sessions starting every two hours from 06:00 through 20:00. The first PT-only entry window begins at 05:45. Verify scanner staffing for that exception.
- End daily passes at the next Manila midnight. Clamp missing renewal dates to month-end and preserve the intended day for future renewals. Use Monday as the proposed weekly reporting boundary.
- Check the actual gym catalog, low-stock thresholds, additional club perks, handling of combined pass and PT purchases, sender setup and expense accounting before live use. Keep unknown values out of production seeds.
