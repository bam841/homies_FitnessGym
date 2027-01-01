# Backend decisions and tests

These are implementation recommendations. Reuse equivalent tables, policies, functions and project conventions. Verify the actual schema first. The names below describe data, not a list of tables to create.

## Identity and access

- Inventory the existing Supabase Auth account, profile and role mapping for the owner using the current trusted configuration. The supplied account hint is incomplete. Never append a guessed domain, match a username prefix, put the address in frontend authorization checks, or create a replacement owner. Preserve the original Auth ID, email and linkage.
- Use the existing verified owner identity for financial access. Restrict reads, writes, summary queries, exports and stored report links at the server or database boundary. Members may see their own approved amounts and trainers their own booking details. Neither gets access to financial reports.
- Google sign-in creates or reuses a member profile. Provision coaches outside admin and public registration through a developer-managed process. Check existing sign-in mappings before assigning defaults. Keep privileged keys out of the client. Verify permitted roles with synthetic fixtures and check that protected data remains unavailable to other roles.
- Identify existing policies and functions before extending them. Apply row-level controls to user-facing records and authorize each state change on the server. Limit member-facing calendar data to availability. Keep personal details out of public schedules.

## Time and money

- Store instants with time zones and calculate boundaries using Asia/Manila. Use server time, including after a refresh, and represent each interval as [start, end). A one-hour request is valid strictly before its deadline. Query-time checks enforce expiry even if cleanup is delayed.
- Proposed month-end convention preserves the intended renewal day across consecutive calendar months. Dec 29 at 15:00 expires Jan 29 at 15:00. Jan 31, 2027 expires Feb 28. Jan 31, 2028 expires Feb 29. A continuous renewal in either case returns to Mar 31. Test leap day annual renewal and local midnight. Persist the original anchor separately if necessary.
- Snapshot the approved rate, tier, quantity and amount in exact pesos using decimal amounts or integer centavos. Use the server catalog to calculate totals. Retain historical prices when a developer updates future rates.
- A cash confirmation is one atomic operation. Check authorized actor, state, deadline and required approvals. Record payment, activate purchased benefits and append an audit event together. Use a unique transaction reference and idempotent retries. A duplicate click must never create revenue or extend access twice.
- If a pass and PT share a checkout, proposed default is separate requests with clear subtotals and independent status. Prevent charging the pass twice when the PT portion is accepted. Never collect funds for an unconfirmable request.

## Coaching

- Use dated slots keyed by coach and start time with a shared request and deadline. For fixed two-hour windows enforce one live claim per coach and time. Reject conflicting appointments for the same member. Check blocked days inside the same transaction. Serialize conflicting changes consistently.
- Validate all submitted slots before reserving. On conflict, release this attempt's changes and identify the unavailable times for reselection. Ignore expired holds immediately. Trainer acceptance changes only the approval state. Decline releases the whole request. Approval must precede session start. Do not sell a past session.
- Proposed behavior for date blocking is to refuse blocks on dates with confirmed bookings or active holds and list conflicts. Never silently cancel a paid session. Push availability changes to all portals and recheck after reconnect and at submit.
- Derive package progress from scheduled, completed and missed sessions. Each confirmed slot consumes at most one credit. Completion and absence are mutually exclusive. Repeated requests leave counts unchanged. Keep PT attendance distinct from QR scan logs.

## Entry, reminders and stock

- Use short-lived server-issued rotating QR values, bound to the authenticated member. Proposed refresh interval is 30 seconds. Validate expiration and current eligibility on the server. Consume a presented value once and allow later entries with fresh codes. Never use a member number as a credential or log raw QR values. Rotation reduces reuse but cannot prevent live sharing by itself.
- Keep entry and checkout as separate scanner actions. Prevent duplicate open visits. Permit checkout of an existing visit even after eligibility ends. Flag missing checkouts for reporting without fabricating visit durations. Count distinct local days for streaks and keep denied scans out of attendance.
- Use a scheduled email queue, one record per membership, expiration instant and reminder offset. Recheck current expiry and recipient before sending. Discard obsolete jobs after early renewal. Test with captured email and synthetic recipients. Never contact real members while testing.
- Record restocks and sales as traceable stock movements. Confirm a sale, decrement stock and post the cash transaction together. Test insufficient stock, retry, and two competing purchases for the last unit. Record low-stock notices once per threshold crossing and clear after replenishment. Seed only test products until actual selling prices and quantities are known.
- Tie manually entered repair expenses to equipment records once. A status change alone posts no expense. Keep pass, club, PT and merchandise revenue distinct. Reconcile payment splits to the original cash amount and exclude pending, rejected and expired requests.
- Use one reporting query and the same Manila date boundaries for the dashboard, PDF and XLSX. Suggested weeks run Monday through Sunday. Show cash received, recorded expenses and cash balance separately. Confirm inventory cost treatment before presenting accounting profit. Never count both restock expense and the same cost of goods in one result.
