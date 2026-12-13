export type MonitorStatus = "up" | "degraded" | "down" | "paused";
export type Severity = "critical" | "major" | "minor";
export type IncidentStatus = "ongoing" | "resolved";
export type ProjectColor = "mint" | "blue" | "violet" | "amber" | "slate";
export type Range = "24h" | "7d" | "30d";

export interface Project {
  id: string;
  name: string;
  slug: string;
  env: "production" | "staging";
  color: ProjectColor;
  desc: string;
  stats?: {
    monitors: number;
    down: number;
    degraded: number;
    uptime: number;
    avg: number;
    openIncidents: number;
  };
}

export interface Monitor {
  id: string;
  projectId: string;
  name: string;
  url: string;
  method: "GET" | "HEAD" | "POST";
  interval: number;
  status: MonitorStatus;
  uptime: number;
  avg: number;
  p95: number;
  lastCheckMin: number;
  ssl: number;
  region: string;
  createdAt: string;
  projectName?: string;
  projectColor?: ProjectColor;
  lastCheckAt?: string | null;
  days?: UptimeDay[];
  spark?: number[];
}

export interface IncidentUpdate {
  at: string;
  text: string;
  author: string;
}

export interface Incident {
  id: string;
  monitorId: string;
  projectId: string;
  title: string;
  severity: Severity;
  status: IncidentStatus;
  startedAt: string;
  resolvedAt: string | null;
  durationMin: number | null;
  cause: string;
  updates: IncidentUpdate[];
  projectName?: string;
  projectColor?: ProjectColor;
  monitorName?: string;
}

export interface AppNotification {
  id: string;
  type: "down" | "recovered" | "ssl" | "degraded" | "billing";
  title: string;
  body: string;
  at: string;
  unread: boolean;
  href: string;
}

export interface CheckRow {
  at: string;
  code: number;
  ms: number;
  region: string;
  ok: boolean;
}

export interface UptimeDay {
  date: Date;
  status: MonitorStatus;
  uptime: number;
}

const MIN = 60_000;
const DAY = 86_400_000;
const now = Date.now();

const minutesAgo = (minutes: number) => new Date(now - minutes * MIN).toISOString();
const daysAgo = (days: number) => new Date(now - days * DAY).toISOString();

export const USER = {
  name: "Alex Rivera",
  email: "alex@atlas.dev",
  role: "Owner",
  workspace: "Atlas Labs",
  workspaceSlug: "atlas-labs",
  plan: "Pro"
};

export const PROJECTS: Project[] = [
  {
    id: "proj_atlas",
    name: "Atlas API",
    slug: "atlas-api",
    env: "production",
    color: "mint",
    desc: "Core platform API, auth and webhooks"
  },
  {
    id: "proj_web",
    name: "Atlas Web",
    slug: "atlas-web",
    env: "production",
    color: "blue",
    desc: "Marketing site and customer dashboard"
  },
  {
    id: "proj_pay",
    name: "Checkout",
    slug: "checkout",
    env: "production",
    color: "violet",
    desc: "Payments and subscription billing"
  },
  {
    id: "proj_docs",
    name: "Docs",
    slug: "docs",
    env: "production",
    color: "amber",
    desc: "Public documentation and guides"
  },
  {
    id: "proj_sandbox",
    name: "Sandbox",
    slug: "sandbox",
    env: "staging",
    color: "slate",
    desc: "Internal experiments and preview deploys"
  }
];

export const MONITORS: Monitor[] = [
  {
    id: "mon_health",
    projectId: "proj_atlas",
    name: "API Health",
    url: "https://api.atlas.dev/health",
    method: "GET",
    interval: 60,
    status: "up",
    uptime: 99.99,
    avg: 138,
    p95: 221,
    lastCheckMin: 0.3,
    ssl: 74,
    region: "us-east-1",
    createdAt: daysAgo(184)
  },
  {
    id: "mon_auth",
    projectId: "proj_atlas",
    name: "Auth Service",
    url: "https://auth.atlas.dev/health",
    method: "GET",
    interval: 60,
    status: "up",
    uptime: 99.97,
    avg: 172,
    p95: 260,
    lastCheckMin: 0.6,
    ssl: 61,
    region: "us-east-1",
    createdAt: daysAgo(184)
  },
  {
    id: "mon_graphql",
    projectId: "proj_atlas",
    name: "GraphQL API",
    url: "https://api.atlas.dev/graphql",
    method: "POST",
    interval: 60,
    status: "degraded",
    uptime: 98.42,
    avg: 684,
    p95: 1240,
    lastCheckMin: 0.2,
    ssl: 74,
    region: "eu-west-1",
    createdAt: daysAgo(92)
  },
  {
    id: "mon_hooks",
    projectId: "proj_atlas",
    name: "Webhook Relay",
    url: "https://hooks.atlas.dev/ping",
    method: "GET",
    interval: 300,
    status: "up",
    uptime: 100,
    avg: 94,
    p95: 148,
    lastCheckMin: 1.1,
    ssl: 120,
    region: "us-east-1",
    createdAt: daysAgo(140)
  },
  {
    id: "mon_www",
    projectId: "proj_web",
    name: "Marketing Site",
    url: "https://atlas.dev",
    method: "GET",
    interval: 300,
    status: "up",
    uptime: 100,
    avg: 118,
    p95: 190,
    lastCheckMin: 0.8,
    ssl: 88,
    region: "us-west-2",
    createdAt: daysAgo(220)
  },
  {
    id: "mon_app",
    projectId: "proj_web",
    name: "App Dashboard",
    url: "https://app.atlas.dev",
    method: "GET",
    interval: 60,
    status: "up",
    uptime: 99.98,
    avg: 206,
    p95: 340,
    lastCheckMin: 0.4,
    ssl: 88,
    region: "us-east-1",
    createdAt: daysAgo(220)
  },
  {
    id: "mon_cdn",
    projectId: "proj_web",
    name: "CDN Assets",
    url: "https://cdn.atlas.dev/ping",
    method: "GET",
    interval: 60,
    status: "down",
    uptime: 96.71,
    avg: 812,
    p95: 2400,
    lastCheckMin: 0.7,
    ssl: 41,
    region: "global",
    createdAt: daysAgo(220)
  },
  {
    id: "mon_checkout",
    projectId: "proj_pay",
    name: "Checkout API",
    url: "https://pay.atlas.dev/health",
    method: "GET",
    interval: 60,
    status: "up",
    uptime: 99.99,
    avg: 184,
    p95: 290,
    lastCheckMin: 0.5,
    ssl: 33,
    region: "us-east-1",
    createdAt: daysAgo(110)
  },
  {
    id: "mon_stripe",
    projectId: "proj_pay",
    name: "Billing Webhooks",
    url: "https://pay.atlas.dev/hooks",
    method: "POST",
    interval: 300,
    status: "degraded",
    uptime: 99.24,
    avg: 438,
    p95: 890,
    lastCheckMin: 1.4,
    ssl: 33,
    region: "eu-west-1",
    createdAt: daysAgo(110)
  },
  {
    id: "mon_docs",
    projectId: "proj_docs",
    name: "Documentation",
    url: "https://docs.atlas.dev",
    method: "GET",
    interval: 300,
    status: "up",
    uptime: 100,
    avg: 86,
    p95: 140,
    lastCheckMin: 1.9,
    ssl: 21,
    region: "us-east-1",
    createdAt: daysAgo(160)
  },
  {
    id: "mon_sandbox",
    projectId: "proj_sandbox",
    name: "Sandbox API",
    url: "https://sandbox.atlas.dev/health",
    method: "GET",
    interval: 300,
    status: "paused",
    uptime: 99.52,
    avg: 410,
    p95: 720,
    lastCheckMin: 18,
    ssl: 55,
    region: "us-east-1",
    createdAt: daysAgo(28)
  },
  {
    id: "mon_preview",
    projectId: "proj_sandbox",
    name: "Preview Deploys",
    url: "https://preview.atlas.dev",
    method: "GET",
    interval: 300,
    status: "up",
    uptime: 99.81,
    avg: 326,
    p95: 610,
    lastCheckMin: 0.9,
    ssl: 12,
    region: "eu-west-1",
    createdAt: daysAgo(28)
  }
];

export const INCIDENTS: Incident[] = [
  {
    id: "inc_cdn",
    monitorId: "mon_cdn",
    projectId: "proj_web",
    title: "CDN assets returning 522 errors",
    severity: "major",
    status: "ongoing",
    startedAt: minutesAgo(18),
    resolvedAt: null,
    durationMin: null,
    cause:
      "Origin DNS resolution failure at the edge provider. Static assets are failing in all regions.",
    updates: [
      {
        at: minutesAgo(18),
        text: "Automated checks failed in 3 regions — HTTP 522 returned by the edge.",
        author: "StackPulse"
      },
      {
        at: minutesAgo(14),
        text: "Escalated to on-call. Investigating origin DNS resolution and edge routing.",
        author: "Alex Rivera"
      },
      {
        at: minutesAgo(6),
        text: "Origin DNS record updated and propagating. Monitoring recovery across regions.",
        author: "Alex Rivera"
      }
    ]
  },
  {
    id: "inc_graphql",
    monitorId: "mon_graphql",
    projectId: "proj_atlas",
    title: "GraphQL response times above threshold",
    severity: "minor",
    status: "resolved",
    startedAt: minutesAgo(222),
    resolvedAt: minutesAgo(180),
    durationMin: 42,
    cause: "Connection pool exhaustion after a traffic surge from a retry storm.",
    updates: [
      {
        at: minutesAgo(222),
        text: "P95 latency crossed 1,200 ms for 5 consecutive checks.",
        author: "StackPulse"
      },
      {
        at: minutesAgo(205),
        text: "Raised connection pool limit and capped client retries.",
        author: "Alex Rivera"
      },
      {
        at: minutesAgo(180),
        text: "Response times back to baseline for 10 minutes. Incident resolved.",
        author: "Alex Rivera"
      }
    ]
  },
  {
    id: "inc_checkout",
    monitorId: "mon_checkout",
    projectId: "proj_pay",
    title: "Checkout API returning 503s",
    severity: "critical",
    status: "resolved",
    startedAt: minutesAgo(2890),
    resolvedAt: minutesAgo(2881),
    durationMin: 9,
    cause:
      "Bad deploy removed a required environment variable. Rolled back to the previous release.",
    updates: [
      {
        at: minutesAgo(2890),
        text: "5xx rate above 20% on /health. Paged on-call.",
        author: "StackPulse"
      },
      {
        at: minutesAgo(2884),
        text: "Deploy #1842 suspected. Rollback started.",
        author: "Priya Shah"
      },
      {
        at: minutesAgo(2881),
        text: "Rollback complete. Error rate at 0%. Incident resolved.",
        author: "Priya Shah"
      }
    ]
  },
  {
    id: "inc_www",
    monitorId: "mon_www",
    projectId: "proj_web",
    title: "Marketing site slow from us-west-2",
    severity: "minor",
    status: "resolved",
    startedAt: minutesAgo(7200),
    resolvedAt: minutesAgo(7179),
    durationMin: 21,
    cause: "Edge cache purge caused a cold cache stampede on the origin.",
    updates: [
      {
        at: minutesAgo(7200),
        text: "TTFB above 2.5 s for checks from the US West region.",
        author: "StackPulse"
      },
      {
        at: minutesAgo(7179),
        text: "Cache warmed and latency normalized. Incident resolved.",
        author: "Alex Rivera"
      }
    ]
  },
  {
    id: "inc_auth",
    monitorId: "mon_auth",
    projectId: "proj_atlas",
    title: "Login failures for OAuth sessions",
    severity: "critical",
    status: "resolved",
    startedAt: daysAgo(9),
    resolvedAt: new Date(now - 9 * DAY + 34 * MIN).toISOString(),
    durationMin: 34,
    cause:
      "Expired signing key was not rotated after the scheduled maintenance window.",
    updates: [
      {
        at: daysAgo(9),
        text: "Auth health check failing with 500 responses in 2 regions.",
        author: "StackPulse"
      },
      {
        at: daysAgo(9),
        text: "Rotated signing keys and invalidated stale sessions.",
        author: "Sam Okafor"
      },
      {
        at: daysAgo(9),
        text: "All regions healthy. Incident resolved.",
        author: "Sam Okafor"
      }
    ]
  },
  {
    id: "inc_docs",
    monitorId: "mon_docs",
    projectId: "proj_docs",
    title: "Documentation certificate renewal failed",
    severity: "minor",
    status: "resolved",
    startedAt: daysAgo(14),
    resolvedAt: new Date(now - 14 * DAY + 12 * MIN).toISOString(),
    durationMin: 12,
    cause:
      "ACME challenge blocked by a stale DNS TXT record. Certificate reissued manually.",
    updates: [
      {
        at: daysAgo(14),
        text: "SSL handshake failed on docs.atlas.dev. Certificate expired.",
        author: "StackPulse"
      },
      {
        at: daysAgo(14),
        text: "Cleared stale TXT record and reissued certificate via ACME.",
        author: "Priya Shah"
      },
      {
        at: daysAgo(14),
        text: "HTTPS restored in all regions. Incident resolved.",
        author: "Priya Shah"
      }
    ]
  }
];

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    type: "down",
    title: "CDN Assets is down",
    body: "HTTP 522 · us-east-1, eu-west-1, ap-south-1",
    at: minutesAgo(18),
    unread: true,
    href: "/app/incidents"
  },
  {
    id: "n2",
    type: "recovered",
    title: "GraphQL API recovered",
    body: "Response time back under 300 ms after 42 minutes",
    at: minutesAgo(180),
    unread: true,
    href: "/app/incidents"
  },
  {
    id: "n3",
    type: "ssl",
    title: "SSL expiring soon",
    body: "Preview Deploys certificate expires in 12 days",
    at: minutesAgo(1440),
    unread: true,
    href: "/app/monitors/mon_preview"
  },
  {
    id: "n4",
    type: "degraded",
    title: "Billing Webhooks degraded",
    body: "P95 latency above 800 ms for 3 checks",
    at: minutesAgo(2600),
    unread: false,
    href: "/app/monitors/mon_stripe"
  }
];

export const MEMBERS = [
  { name: "Alex Rivera", email: "alex@atlas.dev", role: "Owner", last: "Active now" },
  { name: "Priya Shah", email: "priya@atlas.dev", role: "Admin", last: "Active 2h ago" },
  { name: "Sam Okafor", email: "sam@atlas.dev", role: "Engineer", last: "Active yesterday" }
];

export const RECIPIENTS = ["alex@atlas.dev", "oncall@atlas.dev", "priya@atlas.dev"];

export const STATUS_PAGE = {
  slug: "atlas-labs",
  org: "Atlas Labs",
  name: "Atlas Labs Status",
  domain: "status.atlas.dev",
  updatedAt: minutesAgo(0)
};

export const findProject = (id: string) => PROJECTS.find((p) => p.id === id);
export const findMonitor = (id: string) => MONITORS.find((m) => m.id === id);
export const projectMonitors = (id: string) =>
  MONITORS.filter((m) => m.projectId === id);
export const openIncidents = () => INCIDENTS.filter((i) => i.status === "ongoing");
export const incidentsSorted = () =>
  [...INCIDENTS].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );
export const monitorIncidents = (id: string) =>
  incidentsSorted().filter((i) => i.monitorId === id);

export function statusMeta(status: MonitorStatus | IncidentStatus) {
  const meta = {
    up: { label: "Operational", cls: "up" },
    degraded: { label: "Degraded", cls: "degraded" },
    down: { label: "Down", cls: "down" },
    paused: { label: "Paused", cls: "paused" },
    ongoing: { label: "Ongoing", cls: "down" },
    resolved: { label: "Resolved", cls: "up" }
  }[status];
  return meta ?? { label: status, cls: "paused" };
}

export function stats() {
  const active = MONITORS.filter((m) => m.status !== "paused");
  const uptime =
    active.reduce((sum, m) => sum + m.uptime, 0) / (active.length || 1);
  const avg = Math.round(
    active.reduce((sum, m) => sum + m.avg, 0) / (active.length || 1)
  );
  return {
    total: MONITORS.length,
    up: MONITORS.filter((m) => m.status === "up").length,
    degraded: MONITORS.filter((m) => m.status === "degraded").length,
    down: MONITORS.filter((m) => m.status === "down").length,
    paused: MONITORS.filter((m) => m.status === "paused").length,
    uptime: Math.round(uptime * 100) / 100,
    avgResponse: avg,
    openIncidents: openIncidents().length,
    checksToday: 34_128 + MONITORS.length * 137
  };
}

export function projectStats(projectId: string) {
  const monitors = projectMonitors(projectId);
  const active = monitors.filter((m) => m.status !== "paused");
  return {
    monitors: monitors.length,
    down: monitors.filter((m) => m.status === "down").length,
    degraded: monitors.filter((m) => m.status === "degraded").length,
    uptime:
      Math.round(
        (active.reduce((sum, m) => sum + m.uptime, 0) / (active.length || 1)) *
          100
      ) / 100,
    avg: Math.round(
      active.reduce((sum, m) => sum + m.avg, 0) / (active.length || 1)
    ),
    openIncidents: INCIDENTS.filter(
      (i) => i.projectId === projectId && i.status === "ongoing"
    ).length
  };
}

/* ------------------------------------------------------------------ */
/* Deterministic demo series — replace with API data in production.    */
/* ------------------------------------------------------------------ */

function hash(str: string) {
  let h = 2_166_136_261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16_777_619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1_664_525) + 1_013_904_223) >>> 0;
    return s / 4_294_967_296;
  };
}

const RANGE_SPEC: Record<Range, { n: number; step: number; amp: number }> = {
  "24h": { n: 49, step: 30 * MIN, amp: 0.28 },
  "7d": { n: 57, step: 3 * 60 * MIN, amp: 0.42 },
  "30d": { n: 61, step: 12 * 60 * MIN, amp: 0.55 }
};

export interface SeriesPoint {
  t: number;
  v: number;
}

export function series(monitor: Monitor, range: Range = "24h"): SeriesPoint[] {
  const spec = RANGE_SPEC[range];
  const rand = rng(hash(monitor.id + ":" + range));
  const base = monitor.avg;
  const points: SeriesPoint[] = [];
  let drift = 0;

  for (let i = 0; i < spec.n; i++) {
    const t = now - (spec.n - 1 - i) * spec.step;
    const wave =
      Math.sin((i / spec.n) * Math.PI * 2.4 + (hash(monitor.id) % 10)) * 0.18;
    drift += (rand() - 0.5) * 0.04;
    drift = Math.max(-0.22, Math.min(0.22, drift));
    let value =
      base * (1 + wave * spec.amp + drift) + (rand() - 0.5) * base * 0.16;

    if (monitor.status === "degraded" && i > spec.n * 0.72) {
      value += base * (0.4 + 0.45 * Math.sin(i * 0.6) ** 2);
    }
    if (monitor.status === "down" && i > spec.n * 0.82) {
      value = Math.max(value, 1800 + rand() * 1300);
    }
    points.push({ t, v: Math.max(28, Math.round(value)) });
  }
  return points;
}

export function aggregateSeries(range: Range): SeriesPoint[] {
  const active = MONITORS.filter((m) => m.status !== "paused");
  const lists = active.map((m) => series(m, range));
  return lists[0].map((point, index) => {
    const values = lists
      .map((list) => list[index]?.v ?? 0)
      .sort((a, b) => a - b);
    return {
      t: point.t,
      v: values[Math.floor(values.length / 2)] ?? 0
    };
  });
}

export function uptimeDays(monitor: Monitor, count = 90): UptimeDay[] {
  const rand = rng(hash(monitor.id + ":days"));
  const bad = 1 - monitor.uptime / 100;
  const pDown = Math.min(0.07, bad * 0.95);
  const pDeg = Math.min(0.12, bad * 1.7 + 0.012);
  const out: UptimeDay[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(now - i * DAY);
    let status: MonitorStatus = "up";
    let uptime = 100;
    const roll = rand();

    if (roll < pDown) {
      status = "down";
      uptime = Math.round(rand() * 60);
    } else if (roll < pDown + pDeg) {
      status = "degraded";
      uptime = Math.round((95 + rand() * 4.4) * 100) / 100;
    }
    if (i === 0) {
      status = monitor.status;
      if (status === "down") uptime = 0;
      if (status === "degraded") uptime = Math.min(uptime, 97.8);
    }
    out.push({ date, status, uptime });
  }
  return out;
}

export function recentChecks(monitor: Monitor, count = 14): CheckRow[] {
  const rand = rng(hash(monitor.id + ":checks") + Math.floor(now / 300_000));
  const regions = ["us-east-1", "us-west-2", "eu-west-1", "ap-south-1", "global"];
  const rows: CheckRow[] = [];

  for (let i = 0; i < count; i++) {
    const isFirstDown = monitor.status === "down" && i < 3;
    const isFirstDeg = monitor.status === "degraded" && i < 2;
    const ms = isFirstDown
      ? Math.round(5000 + rand() * 1000)
      : Math.round(
          monitor.avg * (0.7 + rand() * 0.65) +
            (isFirstDeg ? monitor.avg * 0.8 : 0)
        );
    rows.push({
      at: new Date(now - i * monitor.interval * 1000).toISOString(),
      code: isFirstDown ? 522 : 200,
      ms,
      region: regions[Math.floor(rand() * regions.length)],
      ok: !isFirstDown
    });
  }
  return rows;
}

export function sparklineValues(seed: string, count = 12) {
  const rand = rng(hash(seed));
  return Array.from({ length: count }, () => 0.4 + rand() * 0.6);
}
