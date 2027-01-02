# Homies Fitness Gym

## Current development phase: Frontend implementation

Priority order:

1. Visual fidelity to the latest Google Stitch designs.
2. Layout and component accuracy.
3. Responsive design.
4. Frontend interactions and navigation.
5. Accessibility and frontend code quality.
6. Backend development — deferred until explicit approval.

## Authoritative design reference

https://stitch.google.com/projects/8469608222035678128

The latest Google Stitch designs are the single source of truth for the application's visual structure. All previous backend plans and feature specifications are obsolete.

## Mandatory rules

- Never use previous backend plans to determine UI layout.
- Never modify the approved design to accommodate existing database schemas or API limitations.
- Never omit a design component because its backend functionality does not exist.
- Never introduce additional UI components simply because previous backend requirements mention them.
- Never invent features, business rules, or design requirements.
- Never prioritize existing functionality over visual fidelity.
- Allow complete restructuring of frontend components when necessary to match Stitch.
- Use realistic mock data and local state where necessary.
- Keep mock data separate from presentation components.
- Preserve security safeguards and production authentication.
- Do not begin backend development or planning without the owner's explicit approval.

## Workflow

Follow **design → frontend → visual approval → backend planning → database design → backend implementation → integration**. Record frontend status and pending visual approvals in [UI_PROGRESS.md](UI_PROGRESS.md). Compare against the current Stitch project before claiming a screen is visually approved.

Keep the existing backend source, Supabase project, migrations, records, authentication configuration, environment variables, dependencies, design assets, Stitch exports, and Git history intact. Existing backend implementation does not set frontend design requirements. Get approval before spending, destructive production changes, or public launch.
