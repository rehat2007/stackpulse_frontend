# Deploying StackPulse Frontend

## Vercel (recommended)

1. Import `rehat2007/stackpulse_frontend`.
2. Framework preset: **Next.js**.
3. Set environment variables:

```env
NEXT_PUBLIC_APP_URL=https://app.stackpulse.dev
NEXT_PUBLIC_API_URL=https://api.stackpulse.dev/api/v1
API_INTERNAL_URL=https://api.stackpulse.dev/api/v1
NEXT_PUBLIC_USE_MOCK=false
```

`API_INTERNAL_URL` is used by Server Components; it should be reachable from the Vercel server runtime. `NEXT_PUBLIC_API_URL` is used by the browser for mutations.

4. Deploy. The backend must allow `https://app.stackpulse.dev` in `WEB_ORIGIN` and set cookies for the shared domain (`.stackpulse.dev`) or use same-site subdomains with `SameSite=Lax`.

## Docker

```bash
docker build -t stackpulse-frontend .
docker run -p 3000:3000 \
  -e API_INTERNAL_URL=https://api.stackpulse.dev/api/v1 \
  -e NEXT_PUBLIC_API_URL=https://api.stackpulse.dev/api/v1 \
  -e NEXT_PUBLIC_APP_URL=https://app.stackpulse.dev \
  stackpulse-frontend
```

The image uses Next.js standalone output.

## Health checks

- Marketing: `GET /`
- Authenticated shell: `GET /login`
- The app itself does not expose a health endpoint; use a browser/uptime check against `/login` or `/`.

## CI

`.github/workflows/ci.yml` runs `npm ci`, `npm run typecheck` and `npm run build` on pushes and pull requests to `main`.
