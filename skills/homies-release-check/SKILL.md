---
name: homies-release-check
description: Verify Homies Fitness Gym frontend screens against the latest Google Stitch project and record visual approval status.
---

Read [AGENTS.md](../../AGENTS.md) and [UI_PROGRESS.md](../../UI_PROGRESS.md). For the current frontend phase:

- Confirm the current Stitch project screen inventory before using local exports.
- Compare each implemented screen with its current Stitch reference at matching viewport sizes. Record visible discrepancies, responsive behavior, interaction behavior, screenshot status, and pending visual approvals in UI_PROGRESS.md.
- Run typecheck and build for frontend changes. Exercise navigation, keyboard use, and production authentication safeguards where affected. Report exactly which checks ran and which did not.
- Do not mark a screen approved without the owner's visual approval. Do not use an old backend requirement to change, omit, or add a design component.

Before any later release, obtain the owner's authorization and define checks for the approved scope. This skill does not authorize backend planning, database work, production changes, or public launch.
