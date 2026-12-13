export type ApiUser = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  avatarColor?: string;
  lastLoginAt?: string | null;
  createdAt?: string;
};

export type ApiWorkspace = {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
  plan: "free" | "pro" | "team";
  timezone?: string;
  limits?: {
    monitors: number;
    minIntervalSec: number;
    historyDays: number;
    seats: number;
  };
  subscriptionStatus?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
};

export type ApiSession = {
  user: ApiUser;
  workspace: ApiWorkspace;
  role: "owner" | "admin" | "engineer" | "viewer";
  usage: {
    monitors: number;
    openIncidents: number;
  };
};

export type ApiStats = {
  total: number;
  up: number;
  degraded: number;
  down: number;
  paused: number;
  uptime: number;
  avgResponse: number;
  p95: number;
  openIncidents: number;
  projects: number;
  checksToday: number;
  plan: "free" | "pro" | "team";
  limits: ApiWorkspace["limits"] | null;
};

export type ApiProject = {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
  description?: string;
  environment: "production" | "staging";
  color: "mint" | "blue" | "violet" | "amber" | "slate";
  retentionDays?: number;
  createdAt?: string;
  stats?: {
    monitors: number;
    down: number;
    degraded: number;
    uptime: number;
    avg: number;
    openIncidents: number;
  };
};

export type ApiMonitorDay = {
  at: string;
  uptime: number;
  status: "up" | "degraded" | "down" | "paused";
};

export type ApiMonitor = {
  id?: string;
  _id?: string;
  projectId: string;
  name: string;
  url: string;
  method: "GET" | "HEAD" | "POST";
  intervalSec: number;
  status: "up" | "degraded" | "down" | "paused";
  uptime30d?: number;
  avgMs?: number;
  p95Ms?: number;
  lastCheckAt?: string | null;
  nextCheckAt?: string | null;
  sslDaysRemaining?: number | null;
  regions?: string[];
  isPaused?: boolean;
  days?: ApiMonitorDay[];
  spark?: number[];
  createdAt?: string;
};

export type ApiIncidentUpdate = {
  _id?: string;
  at: string;
  text: string;
  authorName?: string;
  type?: "auto" | "manual";
};

export type ApiIncident = {
  id?: string;
  _id?: string;
  projectId: string | { _id?: string; id?: string; name?: string; color?: string };
  monitorId: string | { _id?: string; id?: string; name?: string; url?: string };
  title: string;
  severity: "critical" | "major" | "minor";
  status: "ongoing" | "resolved";
  visibility?: "public" | "internal";
  startedAt: string;
  resolvedAt?: string | null;
  durationMin?: number | null;
  cause?: string;
  updates?: ApiIncidentUpdate[];
};

export type ApiNotification = {
  id?: string;
  _id?: string;
  type: "down" | "recovered" | "ssl" | "degraded" | "billing";
  title: string;
  body?: string;
  href?: string;
  unread?: boolean;
  readAt?: string | null;
  createdAt: string;
};

export type ApiSeriesPoint = {
  t: string;
  v: number;
};

export type ApiCheck = {
  _id?: string;
  checkedAt: string;
  ok: boolean;
  statusCode: number;
  latencyMs: number;
  region: string;
  error?: { code?: string | null; message?: string | null } | null;
};

export type ApiDailyStat = {
  day: string;
  uptimePct?: number;
  status: "up" | "degraded" | "down" | "paused";
};

export type ApiProjectDetail = {
  project: ApiProject;
  monitors: ApiMonitor[];
  incidents: ApiIncident[];
};

export type ApiMonitorDetail = {
  monitor: ApiMonitor;
  project: ApiProject;
  checks: ApiCheck[];
  dailyStats: ApiDailyStat[];
  incidents: ApiIncident[];
};

export type ApiStatusPage = {
  page: {
    slug: string;
    name: string;
    org: string;
    isPublic: boolean;
    subscribersEnabled: boolean;
    theme?: { accent?: string; logoUrl?: string | null };
  };
  workspace: { name: string; plan: string } | null;
  projects: Array<
    ApiProject & {
      monitors: Array<{
        id: string;
        name: string;
        url: string;
        status: "up" | "degraded" | "down" | "paused";
        uptime: number;
        avgMs: number;
        days: ApiMonitorDay[];
      }>;
    }
  >;
  incidents: {
    ongoing: ApiIncident[];
    history: ApiIncident[];
  };
  metrics: {
    uptime: number;
    avgResponse: number;
    monitors: number;
    openIncidents: number;
  };
};
