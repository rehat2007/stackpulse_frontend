# StackPulse Ã¢â‚¬â€ Frontend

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

The app renders **seeded mock data** by default (`NEXT_PUBLIC_USE_MOCK=true`), so it runs with no backend, database or API keys.

## Routes

| Route | Page |
| --- | --- |
| `/` | Marketing site |
| `/login` | Sign in / create account |
| `/app` | Monitoring overview |
| `/app/projects` | Projects |
| `/app/monitors` | Monitors |
| `/app/incidents` | Incidents |
| `/app/settings?tab=notifications` | Settings (5 tabs) |
| `/status/atlas-labs` | Public status page |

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

1. Start the companion `stackpulse_backend` repository (see its README).
2. In `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_USE_MOCK=false
```

3. Replace the mock imports in pages with `apiFetch` calls. The API returns `{ data }` envelopes; `apiFetch` unwraps them.

Server components should forward cookies to the API (the login flow uses httpOnly cookies). See `lib/api.ts` and the blueprint, Phase 4.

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
npm run build      # production build
npm start          # serve the build
```

## Demo notes

- Login is prefilled with `alex@atlas.dev` / `stackpulse-demo` and redirects to `/app`.
- All data on the app pages is mock data until `NEXT_PUBLIC_USE_MOCK=false`.
- `Ã¢Å’ËœK` / `Ctrl+K` opens the command palette inside the app.
- The theme toggle supports dark and light and is persisted by `next-themes`.

## Repository setup

This repository is intentionally separate from the API so each app can install, build, deploy and version independently.

- Default branch: `main`
- Package name: `stackpulse-frontend`
- CI: `.github/workflows/ci.yml`
- Shared build blueprint: `docs/PROJECT_BLUEPRINT.md`
- API contract changes must be coordinated with `stackpulse_backend`.

### Create the GitHub repository and push

The local repository is initialized and committed. Once the empty GitHub repository exists:

```powershell
git remote add origin https://github.com/<your-account>/stackpulse_frontend.git
git push -u origin main
```
