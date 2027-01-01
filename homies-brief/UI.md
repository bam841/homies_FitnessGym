# Stitch visual guide

Use the approved public landing page as the regression baseline. Preserve its layout, copy, assets, animation, links and styling at every viewport. Guard booking at the destination so the public page stays intact. Scope portal styles and fonts to their layout. Check for indirect changes from shared components, global selectors and Tailwind configuration.

The included files come from the supplied 11-screen HTML export of My Fitness. The live Stitch project 8469608222035678128 was unavailable for comparison. Prefer matching, newer approved references if found in the repository. The business rules override prototype copy, sample names, totals, dates and controls. Use Homies Fitness Gym branding throughout the redesigned app unless the owner specifies another label.

## Screen map

Read only the related file under `screens/`. These are original prototypes with extracted JPEG assets. They can load external Tailwind and Google Fonts resources and use browser storage for demos. Keep them outside the app bundle and public assets. Never run their scripts in production. When viewing offline, styles or fonts may be unavailable.

| File | Keep the visual structure | Adapt the behavior |
|---|---|---|
| registration.html | Split layout, hero type and form rhythm | Google sign-in and any required profile completion. Remove password and weekly-plan fields. |
| booking.html | Rate toggle, plan cards, summary, trainer calendar | Show approved prices, separate club benefits from entry and support PT alone. Show selected dates, count and total before submission. |
| admin-passes.html | Queue, status, summary and history | Use the same prices as members, cash only, actual confirmation time and a live deadline. Remove arbitrary start dates and sample payment methods. |
| members.html | Search, filters and member rows | Show actual access, perks and expiration separately. Derive current state from real records. |
| member-dashboard.html | Streak, visits, pass, bookings and attendance | Replace the simulated check-in with a rotating QR. Show local expiration, PT schedule and equipment notices. |
| scanner.html | Scanner, result panel and history | Staff camera, explicit check-in and checkout modes. Remove test buttons and typed ID entry. Show access type or clear denial. |
| admin-coaching.html | Trainer selection, calendar and approval queue | Show only valid two-hour windows. Require coach acceptance before cash approval. |
| trainer.html | Day calendar, requests, client list and progress | Allow day blocking, schedule approval and attendance outcomes. Remove arbitrary slot editing. |
| equipment.html | Status cards, equipment groups, maintenance actions | Add manual cost entry linked to the repair. Publish active maintenance and clear notices upon restoration. |
| finance.html | Period selector, metric hierarchy and ledger | Support daily, weekly, monthly and yearly figures, manual expenses and PDF/XLSX exports for the owner. Remove invented targets. |
| settings.html | Panel structure where applicable | Remove price, branding and operating-hours editors. Keep operational controls only where approved. |

Overview, stock/restock and POS have no standalone screens in this export. Check the current repo first. For missing screens reuse the admin shell, finance metrics, members table and booking summary patterns. Document visual adaptations instead of claiming direct matches.

## Shared styling

- Colors in hex use canvas #141414, panels #1C1B1B, raised panels #262525, dividers #313030, text #F3F0EF, muted text #ADABAA, lime #B8F82E, on-lime #131F00 and errors #FF5449.
- Red Hat Display headings at 38/44 px desktop, 28/34 px mobile, weight 800. Radio Canada Big body at 14/22 px. Source Code Pro for monospaced values. Material Symbols Outlined for icons.
- Use 4, 8, 16, 24 and 32 px spacing. On large screens use a 240 px admin sidebar, 24 px main gutters, 8 px typical card corners. Dashboard content caps at 1280 px and booking at 1024 px.
- Use the reference component states. Default changes last 150 ms and entrances 240 ms. Respect reduced motion. Keep keyboard focus visible, label controls and provide text for state changes.
- Compare the target screen and implementation at equal viewport sizes. Check 390, 768 and 1440 px widths, long names, loading, empty, error, denied and expired states. Ensure the QR, actions and calendar fit. Confine horizontal scrolling to wide tables. Record actual differences and any untested viewport.
