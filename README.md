# StackPulse — Frontend

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + GSAP + Three.js + TanStack Query.

This is the **frontend repository** of StackPulse, an uptime and response-time monitoring SaaS. The API lives in the companion repository:

- **Backend:** [`stackpulse_backend`](https://github.com/rehat2007/stackpulse_backend)
- **Full build blueprint:** [`docs/PROJECT_BLUEPRINT.md`](docs/PROJECT_BLUEPRINT.md)

## Run

```powershell
# from the repository root
npm install
copy .env.local.example .env.local
npm run dev
```

Open <http://localhost:3000>.

The app now runs against the **live Express API** and needs the companion backend plus MongoDB. Server Components forward the httpOnly session cookies to `API_INTERNAL_URL`; browser mutations go to `NEXT_PUBLIC_API_URL` with credentials. Mock data remains in `lib/mock-data.ts` as the seed/reference fixture, not the default data source.

`.env.local`:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
API_INTERNAL_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_USE_MOCK=false
```

## Preview without a database

To inspect the UI before MongoDB is configured, enable preview mode in `.env.local`:

```bash
NEXT_PUBLIC_DEMO_MODE=true
```

Restart `npm run dev`. Every route then renders seeded demo data and login accepts the demo credentials. Mutations are acknowledged but **not persisted**; set the flag back to `false` when the Express API and MongoDB are running.

## Routes

| Route | Page |
| --- | --- |
| `/` | Marketing site |
| `/login` | Sign in / create account |
| `/app` | Monitoring overview |
| `/app/projects` | Projects |
| `/app/projects/[id]` | Project settings + monitors |
| `/app/monitors` | Monitors |
| `/app/monitors/[id]` | Monitor detail, checks, chart, incidents |
| `/app/incidents` | Incidents |
| `/app/settings?tab=notifications` | Settings (notifications, integrations, team, API keys, billing) |
| `/join/[token]` | Accept a team invitation |
| `/status/[slug]` | Public status page |

## Where everything lives

```
src/
  app/
    page.tsx                     marketing
    login/page.tsx               auth
    (app)/app/                   authenticated shell
      layout.tsx                 sidebar + topbar
      page.tsx                   overview
      projects/page.tsx
      monitors/page.tsx
      incidents/page.tsx
      settings/page.tsx
    status/[slug]/page.tsx       public status page
    globals.css                  design tokens + Tailwind theme
  components/
    ui/                          button, card, pill, input, avatar, logo, toggles
    marketing/                   nav, hero, sections
    app/                         shell, sidebar, topbar, cards, charts, lists
    charts/                      response chart, sparkline, uptime bars
    three/probe-globe.tsx        Three.js hero scene
    motion/reveal.tsx            GSAP ScrollTrigger reveal
    auth/, status/               page-specific widgets
  lib/
    mock-data.ts                 seeded demo data + deterministic generators
    api.ts                       typed fetch wrapper for the Express API
    plans.ts                     pricing + plan limits
    format.ts, utils.ts, gsap.ts
```

## Connect the API

1. Start the companion `stackpulse_backend` repository (see its README) and seed MongoDB.
2. Copy `.env.local.example` to `.env.local`.
3. Start the app. Authentication is real: login/register call `/auth/login` and `/auth/register`, the API sets `sp_at` / `sp_rt` httpOnly cookies, and the app layout forwards those cookies to `API_INTERNAL_URL`.
4. Browser mutations use `apiFetch` with `credentials: "include"` and one silent refresh on `401`. Server Components use `serverApi` in `lib/server-api.ts`.

The app pages now read the live API: `/stats`, `/stats/series`, `/projects`, `/monitors`, `/incidents`, `/notifications` and `/status-pages/:slug`.

## Motion

- `lib/gsap.ts` registers ScrollTrigger.
- `<Reveal>` animates sections on scroll.
- The hero uses a GSAP timeline for staggered entrance.
- The 3D globe is lazy-loaded client-side, checks WebGL/reduced-motion, and falls back to a static glow.
- `prefers-reduced-motion` disables reveal, float and 3D rotation.

## Scripts

```powershell
npm run dev        # Next dev server
npm run typecheck  # tsc --noEmit
npm test           # Vitest unit tests
npm run build      # production build
npm start          # serve the build
```

## Demo notes

- Login is prefilled with `alex@atlas.dev` / `stackpulse-demo` and redirects to `/app`.
- App pages require the live Express API and a seeded MongoDB workspace. The marketing site and login screen still render without it.
- Seed the demo workspace in `stackpulse_backend` with `npm run seed`, then sign in with the credentials above.
- `⌘K` / `Ctrl+K` opens the command palette inside the app.
- The theme toggle supports dark and light and is persisted by `next-themes`.
- Workspace data refreshes from the API every 30 seconds while the tab is visible.
- Live routes include the dashboard, projects, monitors, monitor detail, incidents, settings, team, billing, status page and invite acceptance.

## Repository setup

This repository is intentionally separate from the API so each app can install, build, deploy and version independently.

- Default branch: `main`
- Repository: `stackpulse_frontend`
- Package name: `stackpulse-frontend`
- Remote: `https://github.com/rehat2007/stackpulse_frontend.git`
- CI: `.github/workflows/ci.yml`
- Deployment: `docs/DEPLOYMENT.md` (Vercel or standalone Docker)
- Shared build blueprint: `docs/PROJECT_BLUEPRINT.md`
- API contract changes must be coordinated with `stackpulse_backend`.

### Push

The repository is initialized, committed, and connected to `origin`.

```powershell
git push -u origin main
```
