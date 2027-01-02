# Frontend progress

## Available Stitch screens

Live reference: https://stitch.google.com/projects/8469608222035678128 (checked 2027-01-02). The canvas has 13 screens: My Fitness — Landing Page; ADMIN_01_Overview_Dashboard; ADMIN_02_Inventory_Management; ADMIN_03_Profit_and_Revenue; ADMIN_04_Equipment_Management; ADMIN_05_Members_Directory; ADMIN_06_Membership_Booking; ADMIN_07_Trainers_and_Schedule; ADMIN_08_QR_Checkin_Log; ADMIN_09_Club_Settings; TRAINER_01_Trainer_Dashboard; USER_02_Member_Dashboard; USER_03_Book_Pass_and_Trainer. See [UI_MAPPING.md](UI_MAPPING.md) for screen IDs and current routes. No registration screen is present in the current canvas.

## Frontend implementation checklist

- [x] React pages and navigation cover all 13 current Stitch screens.
- [x] Rework admin overview, inventory, revenue, equipment, member directory, booking, trainers, check-in, and settings toward their current Stitch compositions.
- [x] Implement the latest ADMIN_03 Profit & Revenue screen: summary cards, revenue streams, expense audit form, and searchable ledger with local preview state.
- [x] Rebuild ADMIN_04 equipment cards and status controls with local Stitch preview data, independent of equipment database availability.
- [x] Rebuild ADMIN_02 inventory summary, add item dialog, stock filters, and audited restock rows with local preview data.
- [x] Rebuild ADMIN_06 membership booking and ADMIN_07 trainer scheduling screens with local preview data and interactions.
- [x] Add the Stitch visit progress treatment to the member dashboard.
- [x] Show preset coach choices by default on the member booking page, with local sample availability and a session-only request preview.
- [x] Keep synthetic portal preview data and local settings defaults outside presentation components.
- [ ] Review the remaining typography, spacing, imagery, and content differences screen by screen before visual approval.
- [ ] Review `/register` and `/login` when an authoritative current design is available.

## Visual discrepancies

- Current comparisons show matching page structure on the revised admin screens, with remaining differences in typography, spacing, sample values, and calendar content.
- ADMIN_03 now uses the latest Stitch ledger figures and form layout. Expense audits update the current page view only; visual approval against a fresh browser capture is pending.
- ADMIN_04 now renders from local preview records so it remains available when equipment database loading fails. Maintenance actions update local page state pending later database integration.
- ADMIN_02 now renders local inventory preview records; add item, search, stock filter, and restock actions update local page state pending database integration.
- ADMIN_06 and ADMIN_07 now use local preview plans, requests, coach roster, and schedules. Booking and training actions update local page state pending database integration.
- The booking page now has the Stitch form, but its confirmation is a session-only preview. Its current plan amounts come from the active catalog and differ from the Stitch sample prices.
- The public booking coach names and times are frontend presets; the training request preview does not create a booking.
- Dashboard profit, margin, uptime, and budget fields display dashes where current frontend data cannot support the reference values.
- Member and trainer dashboards, the public booking screen, and landing page still need detailed visual review against the live reference.
- Registration has no current Stitch screen for comparison.

## Responsive design status

- The 12 portal screens were recaptured at 390, 768, 1024, 1440, and 1920 px after the booking form edit. Browser overflow assertions passed at those widths.
- Mobile and tablet visual approval is pending.

## Frontend interaction status

- Navigation, search, filters, scanner, payment review, restock, and equipment status actions are present. The browser workflow exercised major routes after the admin page revisions.
- Profit & Revenue search filters ledger rows, and its audit form adds a local expense row while updating operating expenses, net profit, and margin. It does not submit to the backend.
- Member booking lets users change the preset coach, choose sample dates and times, and preview their selection. The browser workflow verifies this without training-rate or coach-roster fetches.
- Booking and trainer scheduling forms use local session feedback. Settings edits also remain local to the session.
- Keyboard, focus, and reduced-motion review is pending for the revised controls.

## Screenshot comparison status

- Stitch reference and React comparison images for the 12 portal screens were refreshed in `ui-verification/`, including the revised booking form.
- Landing captures exist and need a current side-by-side review.

## Pending visual approvals

- [ ] Landing page.
- [ ] Nine admin screens.
- [ ] Trainer dashboard.
- [ ] Member dashboard.
- [ ] Public booking screen.
- [ ] Registration and sign-in, pending an authoritative current design.
