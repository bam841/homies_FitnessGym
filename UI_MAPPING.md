# Current Stitch screen mapping

Source: [Google Stitch project 8469608222035678128](https://stitch.google.com/projects/8469608222035678128), checked 2027-01-02. The live project is authoritative if this snapshot changes. These routes identify the current implementation only; they do not constrain how components may be restructured to match Stitch.

| Stitch screen | Screen ID | Current route | Current page |
| --- | --- | --- | --- |
| My Fitness — Landing Page | node_10326915899167224259 | `/` | `src/pages/LandingPage.tsx` |
| ADMIN_01_Overview_Dashboard | node_4608195737523909936 | `/admin` | `src/pages/DashboardOverviewPage.tsx` |
| ADMIN_02_Inventory_Management | node_2984834098584699143 | `/admin/inventory` | `src/pages/InventoryPage.tsx` |
| ADMIN_03_Profit_and_Revenue | node_16536595842742635716 | `/admin/finance` | `src/pages/ProfitRevenuePage.tsx` |
| ADMIN_04_Equipment_Management | node_12612464216958852234 | `/admin/equipment` | `src/pages/EquipmentPage.tsx` |
| ADMIN_05_Members_Directory | node_2381760132930303428 | `/admin/members` | `src/pages/MembersPage.tsx` |
| ADMIN_06_Membership_Booking | node_17358540864620029451 | `/admin/bookings` | `src/pages/BookingPage.tsx` |
| ADMIN_07_Trainers_and_Schedule | node_9571160498312847405 | `/admin/trainers` | `src/pages/TrainerSchedulePage.tsx` |
| ADMIN_08_QR_Checkin_Log | node_16295140001706294581 | `/admin/check-ins` | `src/pages/CheckInPage.tsx` |
| ADMIN_09_Club_Settings | node_5356306995565591980 | `/admin/settings` | `src/pages/SettingsPage.tsx` |
| TRAINER_01_Trainer_Dashboard | node_918596212990609810 | `/account` | `src/pages/AuthPage.tsx` |
| USER_02_Member_Dashboard | node_3754922538974807710 | `/member/pass` | `src/pages/MemberPassPage.tsx` |
| USER_03_Book_Pass_and_Trainer | node_9610666458187317158 | `/book` | `src/pages/PublicBookingPage.tsx` |

The current Stitch canvas has no registration screen. `/register` and `/login` exist in the app; the local registration HTML is historical and has no current Stitch approval. See [UI_PROGRESS.md](UI_PROGRESS.md) for comparison and approval status.
