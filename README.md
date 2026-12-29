# homies_FitnessGym

Homies Fitness Gym — commercial gym landing page and club operations dashboard built with Vite, React, TypeScript, and Tailwind CSS from Google Stitch designs.

## Features

- **Landing Page (`/`)**: Hero slider, video profile preview modal, service programs, facilities bento showcase, and achievements & skills metrics.
- **Public Membership Booking (`/booking`)**: Standalone member booking panel (no admin access) with Daily (`₱350`), Weekly (`₱1,500`), and Monthly (`₱3,200`) passes, live summary, and instant booking confirmation pass.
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
