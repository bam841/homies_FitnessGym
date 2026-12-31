---
name: homies-release-check
description: Verify a Homies Fitness Gym implementation phase or launch, including Supabase role boundaries, Manila check-ins, bookings, stock and payment integrity, and staging evidence.
---

Read [PROGRESS.md](../../PROGRESS.md) to identify the active phase. Run the existing typecheck, build, and feature checks before advancing the verified phase.

- Test actual Supabase access with guest, member, trainer, staff, and admin sessions. Confirm own-row access, cross-member isolation, and that account metadata and profile edits cannot elevate roles.
- Race overlapping bookings, QR scans around Manila midnight, and two cashiers selling the final SKU unit. Replay sale and renewal requests with the same idempotency key and confirm one ledger entry per operation.
- Use Playwright on a mobile member pass, public booking, and front-desk check-in. Exercise camera denial and keyboard scanner fallback. Record physical camera and scanner checks separately when hardware is needed.
- Run k6 only on authorized staging with synthetic data. Record workload, duration, response times, errors, and post-run database invariants. Label initial traffic targets as assumptions until confirmed.
- Before public launch, verify monitoring captures a test error, restore a backup in isolation, and rehearse rollback. Obtain launch authorization.
- Record what ran, outcomes, and the next unfinished task. Name inputs or environments still needed.
