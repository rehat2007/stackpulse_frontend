/**
 * Preview mode — serves API-shaped data from the seeded mock fixtures so the
 * UI can be inspected without MongoDB. Enable with NEXT_PUBLIC_DEMO_MODE=true.
 * Mutations are acknowledged but not persisted.
 */
import {
  INCIDENTS,
  MEMBERS,
  MONITORS,
  NOTIFICATIONS,
  PROJECTS,
  STATUS_PAGE,
  USER,
  aggregateSeries,
  findMonitor,
  findProject,
  incidentsSorted,
  openIncidents,
  projectMonitors,
  projectStats,
  recentChecks,
  series,
  stats,
  uptimeDays
} from "@/lib/mock-data";
import type { Range } from "@/lib/mock-data";

export const demoEnabled =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
  process.env.DEMO_MODE === "true";

const LIMITS = {
  monitors: 25,
  minIntervalSec: 30,
  historyDays: 90,
  seats: 5
};

const iso = (minutesAgo: number) =>
  new Date(Date.now() - minutesAgo * 60_000).toISOString();

function apiProject(project: (typeof PROJECTS)[number]) {
  return {
    _id: project.id,
    id: project.id,
    name: project.name,
    slug: project.slug,
    description: project.desc,
    environment: project.env,
    color: project.color,
    retentionDays: 90,
    stats: projectStats(project.id)
  };
}

function apiMonitor(monitor: (typeof MONITORS)[number], withHistory = false) {
  return {
    _id: monitor.id,
    id: monitor.id,
    projectId: monitor.projectId,
    name: monitor.name,
    url: monitor.url,
    method: monitor.method,
    intervalSec: monitor.interval,
    status: monitor.status,
    uptime30d: monitor.uptime,
    avgMs: monitor.avg,
    p95Ms: monitor.p95,
    lastCheckAt: iso(monitor.lastCheckMin),
    sslDaysRemaining: monitor.ssl,
    regions: ["us-east-1", "us-west-2", "eu-west-1"],
    isPaused: monitor.status === "paused",
    createdAt: monitor.createdAt,
    ...(withHistory
      ? {
          days: uptimeDays(monitor, 90).map((day) => ({
            at: day.date.toISOString(),
            uptime: day.uptime,
            status: day.status
          })),
          spark: recentChecks(monitor, 12)
            .map((check) => check.ms)
            .reverse()
        }
      : {})
  };
}

function apiIncident(incident: (typeof INCIDENTS)[number]) {
  const project = findProject(incident.projectId);
  const monitor = findMonitor(incident.monitorId);
  return {
    _id: incident.id,
    id: incident.id,
    projectId: project
      ? { _id: project.id, id: project.id, name: project.name, color: project.color }
      : incident.projectId,
    monitorId: monitor
      ? { _id: monitor.id, id: monitor.id, name: monitor.name, url: monitor.url }
      : incident.monitorId,
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    visibility: "public",
    startedAt: incident.startedAt,
    resolvedAt: incident.resolvedAt,
    durationMin: incident.durationMin,
    cause: incident.cause,
    updates: incident.updates.map((update) => ({
      at: update.at,
      text: update.text,
      authorName: update.author,
      type: update.author === "StackPulse" ? "auto" : "manual"
    }))
  };
}

function session() {
  return {
    user: {
      _id: "user_alex",
      id: "user_alex",
      name: USER.name,
      email: USER.email,
      avatarColor: "blue",
      createdAt: iso(220 * 24 * 60)
    },
    workspace: {
      _id: "ws_atlas",
      id: "ws_atlas",
      name: USER.workspace,
      slug: STATUS_PAGE.slug,
      plan: "pro",
      timezone: "America/Los_Angeles",
      limits: LIMITS,
      subscriptionStatus: "active",
      currentPeriodEnd: iso(-30 * 24 * 60),
      cancelAtPeriodEnd: false
    },
    role: "owner",
    usage: {
      monitors: MONITORS.length,
      openIncidents: openIncidents().length
    }
  };
}

function statsPayload() {
  const summary = stats();
  return {
    ...summary,
    p95: Math.max(...MONITORS.map((monitor) => monitor.p95)),
    projects: PROJECTS.length,
    plan: "pro",
    limits: LIMITS
  };
}

function statusPage() {
  const summary = stats();
  const active = MONITORS.filter((monitor) => monitor.status !== "paused");
  return {
    page: {
      slug: STATUS_PAGE.slug,
      name: STATUS_PAGE.name,
      org: STATUS_PAGE.org,
      isPublic: true,
      subscribersEnabled: true,
      theme: { accent: "mint", logoUrl: null }
    },
    workspace: { name: USER.workspace, plan: "pro" },
    projects: PROJECTS.map((project) => ({
      ...apiProject(project),
      monitors: projectMonitors(project.id).map((monitor) => ({
        id: monitor.id,
        name: monitor.name,
        url: monitor.url,
        status: monitor.status,
        uptime: monitor.uptime,
        avgMs: monitor.avg,
        days: uptimeDays(monitor, 90).map((day) => ({
          at: day.date.toISOString(),
          uptime: day.uptime,
          status: day.status
        }))
      }))
    })),
    incidents: {
      ongoing: openIncidents().map(apiIncident),
      history: incidentsSorted()
        .filter((incident) => incident.status === "resolved")
        .slice(0, 10)
        .map(apiIncident)
    },
    metrics: {
      uptime: summary.uptime,
      avgResponse: summary.avgResponse,
      monitors: MONITORS.length,
      openIncidents: openIncidents().length
    }
  };
}

function teamPayload() {
  return {
    members: MEMBERS.map((member, index) => ({
      id: `member_${index}`,
      name: member.name,
      email: member.email,
      avatarColor: index === 0 ? "blue" : index === 1 ? "violet" : "mint",
      role: member.role.toLowerCase(),
      joinedAt: iso(180 * 24 * 60),
      lastActiveAt: iso(index * 120)
    })),
    invites: [],
    seats: { used: MEMBERS.length, limit: LIMITS.seats },
    plan: "pro"
  };
}

const API_KEYS = [
  {
    id: "key_prod",
    name: "Production · read + write",
    prefix: "sp_live_7f91",
    scopes: ["read", "write"],
    lastUsedAt: iso(120),
    createdAt: iso(180 * 24 * 60)
  },
  {
    id: "key_ci",
    name: "CI · read only",
    prefix: "sp_live_3b07",
    scopes: ["read"],
    lastUsedAt: iso(24 * 60),
    createdAt: iso(90 * 24 * 60)
  }
];

export function demoApi(method: string, path: string): unknown {
  const url = new URL(path, "http://demo.local");
  const route = url.pathname.replace(/\/+$/, "") || "/";
  const range = (url.searchParams.get("range") ?? "24h") as Range;

  if (route === "/auth/me" || route === "/auth/login" || route === "/auth/register") {
    return session();
  }
  if (route === "/auth/logout" || route === "/auth/refresh") return { ok: true };

  if (route === "/stats") return statsPayload();
  if (route === "/stats/series") {
    return aggregateSeries(range).map((point) => ({
      t: new Date(point.t).toISOString(),
      v: point.v
    }));
  }

  if (route === "/projects" && method === "GET") {
    return PROJECTS.map(apiProject);
  }
  const projectMatch = route.match(/^\/projects\/([^/]+)$/);
  if (projectMatch) {
    const project = findProject(projectMatch[1]);
    if (!project) return null;
    if (method !== "GET") return { ok: true, _id: project.id };
    return {
      project: apiProject(project),
      monitors: projectMonitors(project.id).map((monitor) =>
        apiMonitor(monitor, true)
      ),
      incidents: incidentsSorted()
        .filter((incident) => incident.projectId === project.id)
        .map(apiIncident)
    };
  }

  if (route === "/monitors" && method === "GET") {
    return MONITORS.map((monitor) => apiMonitor(monitor, true));
  }
  const monitorSeries = route.match(/^\/monitors\/([^/]+)\/series$/);
  if (monitorSeries) {
    const monitor = findMonitor(monitorSeries[1]);
    return monitor
      ? series(monitor, range).map((point) => ({
          t: new Date(point.t).toISOString(),
          v: point.v
        }))
      : [];
  }
  const monitorMatch = route.match(/^\/monitors\/([^/]+)$/);
  if (monitorMatch) {
    const monitor = findMonitor(monitorMatch[1]);
    if (!monitor) return null;
    if (method !== "GET") return { ok: true, _id: monitor.id };
    const project = findProject(monitor.projectId);
    return {
      monitor: apiMonitor(monitor, true),
      project: project ? apiProject(project) : null,
      checks: recentChecks(monitor, 14).map((check) => ({
        checkedAt: check.at,
        ok: check.ok,
        statusCode: check.code,
        latencyMs: check.ms,
        region: check.region
      })),
      dailyStats: uptimeDays(monitor, 90).map((day) => ({
        day: day.date.toISOString(),
        uptimePct: day.uptime,
        status: day.status
      })),
      incidents: incidentsSorted()
        .filter((incident) => incident.monitorId === monitor.id)
        .map(apiIncident)
    };
  }

  if (route === "/incidents" && method === "GET") {
    return incidentsSorted().map(apiIncident);
  }
  if (route.startsWith("/incidents/")) {
    return { ok: true };
  }

  if (route === "/notifications") {
    return NOTIFICATIONS.map((notification) => ({
      _id: notification.id,
      id: notification.id,
      type: notification.type,
      title: notification.title,
      body: notification.body,
      href: notification.href,
      unread: notification.unread,
      createdAt: notification.at
    }));
  }
  if (route === "/notifications/read-all") return { ok: true };

  const statusMatch = route.match(/^\/status-pages\/([^/]+)(?:\/subscribe)?$/);
  if (statusMatch) {
    if (method === "POST") return { subscribed: true };
    return statusPage();
  }

  if (route === "/billing") {
    return {
      plan: "pro",
      status: "active",
      currentPeriodEnd: iso(-30 * 24 * 60),
      cancelAtPeriodEnd: false,
      limits: LIMITS,
      hasCustomer: true
    };
  }
  if (route === "/billing/checkout" || route === "/billing/portal") {
    return { url: "#preview" };
  }

  if (route === "/settings") {
    return {
      notifications: {
        down: true,
        recovery: true,
        ssl: true,
        degraded: true,
        weeklyDigest: false,
        billing: true
      }
    };
  }
  if (route.startsWith("/settings/")) return { ok: true };

  if (route === "/team") return teamPayload();
  if (route.startsWith("/team/")) return { ok: true, acceptUrl: "#preview" };

  if (route === "/api-keys" && method === "GET") return API_KEYS;
  if (route === "/api-keys" && method === "POST") {
    return { name: "Preview key", key: "sp_live_preview_read_only" };
  }
  if (route.startsWith("/api-keys/")) return { ok: true };

  return {};
}
