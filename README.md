# homies_FitnessGym

Homies Fitness Gym — commercial gym landing page and club operations dashboard built with Vite, React, TypeScript, and Tailwind CSS from Google Stitch designs.

## Features

- **Landing Page (`/`)**: Hero slider, live spinning marquee ticker, commercial **Gym Equipment Showcase (`#equipment`)** with zone filters, **Personal Trainers (`#trainers`)** section, facilities bento showcase, and achievements metrics.
- **Trainer Background Pages (`/trainers/:trainerId`)**: Standalone public coach profiles showing bio, coaching philosophy, certifications, specialties, focus metrics, weekly floor schedule (`6:00 AM – 10:00 PM`), and direct PT booking buttons.
- **Public Membership & Trainer Booking (`/booking`)**: Standalone member booking panel (no admin access) featuring official Homies rates — **Daily (`₱200` Student / `₱250` Regular)**, **Monthly (`₱1,399` Student / `₱1,699` Regular)**, **1 Year Membership (`₱1,000`, takes effect 2027)**, and optional **Personal Trainer (`₱300/session` or `₱2,000` for 12-session PT Promo)** with live coach availability checks. All bookings start as **Pending** until activated by the gym owner.
- **Admin & Inventory Dashboard (`/dashboard`)**: Operations banner, live KPI cards, category spotlights, interactive inventory restocking, profit margin breakdown, and restock queue.
- **Inventory Panel (`/dashboard/inventory`)**: Full supply ledger with low-stock filtering and `+10 Restock` actions.
- **Profit & Revenue (`/dashboard/profit`)**: Monthly Philippine Peso (`₱`) revenue, expenses, net margin, and searchable transaction entries.
- **Equipment Status (`/dashboard/equipment`)**: Floor zone readiness and maintenance tracking.
- **Members Directory (`/dashboard/members`)**: Searchable member roster with status filters (`All`, `Active`, `Expiring Soon`).
- **Membership Booking (`/dashboard/booking`)**: Interactive Daily (`₱350`), Weekly (`₱1,500`), and Monthly (`₱3,200`) pass booking form with live summary and booking ledger.
- **Club Settings (`/dashboard/settings`)**: Configurable club name, currency, operating hours, and low-stock thresholds.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — Build for production
- `npm run preview` — Preview the production build
