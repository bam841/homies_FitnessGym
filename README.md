# Homies Fitness Gym

React, TypeScript, Vite, and Tailwind application for the Homies Fitness Gym website and portals. The [latest Google Stitch project](https://stitch.google.com/projects/8469608222035678128) is the visual reference. See [AGENTS.md](AGENTS.md) for current development priorities and [UI_PROGRESS.md](UI_PROGRESS.md) for frontend status.

## Local development

```bash
npm ci
npm run dev
```

Run `npm run typecheck` and `npm run build` to verify the frontend. `npm run test:auth-browser` exercises existing sign-in and routes with simulated responses. The repository also contains database and Supabase test scripts for the existing implementation; they do not define frontend requirements. Use `npm run test:supabase` only against an authorized disposable Supabase environment.

The app's existing production authentication uses Supabase Auth. For local sign-in, configure `.env.local` from `.env.example` with the project's public URL and key, plus an authorized Google OAuth setup. Keep secrets out of Vite and version control. Do not change production authentication or security safeguards while implementing the frontend.

Design exports and screenshot comparisons are under `ui-verification/`; older extracted HTML references remain under `homies-brief/screens/`. Check the live Stitch project for its current screen set before using a local export.
