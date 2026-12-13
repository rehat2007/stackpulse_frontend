import type {
  AppNotification,
  Incident,
  Monitor,
  Project,
  UptimeDay
} from "@/lib/mock-data";
import type {
  ApiIncident,
  ApiMonitor,
  ApiNotification,
  ApiProject,
  ApiSeriesPoint,
  ApiStats
} from "@/lib/api-types";
import type { SeriesPoint } from "@/lib/mock-data";

export function idOf(value: { id?: string; _id?: string } | string): string {
  if (typeof value === "string") return value;
  return value.id ?? value._id ?? "";
}

export function adaptProject(project: ApiProject): Project {
  return {
    id: idOf(project),
    name: project.name,
    slug: project.slug,
    env: project.environment,
    color: project.color,
    desc: project.description ?? "",
    stats: project.stats
  };
}

export function adaptMonitor(
  monitor: ApiMonitor,
  projects: Project[] = []
): Monitor {
  const project = projects.find((item) => item.id === monitor.projectId);
  const lastCheck = monitor.lastCheckAt
    ? Math.max(
        0,
        Math.round((Date.now() - new Date(monitor.lastCheckAt).getTime()) / 60_000)
      )
    : 0;

  const days: UptimeDay[] | undefined = monitor.days?.map((day) => ({
    date: new Date(day.at),
    status: day.status,
    uptime: day.uptime
  }));

  return {
    id: idOf(monitor),
    projectId: monitor.projectId,
    name: monitor.name,
    url: monitor.url,
    method: monitor.method,
    interval: monitor.intervalSec,
    status: monitor.status,
    uptime: monitor.uptime30d ?? 100,
    avg: monitor.avgMs ?? 0,
    p95: monitor.p95Ms ?? 0,
    lastCheckMin: lastCheck,
    ssl: monitor.sslDaysRemaining ?? 0,
    region: monitor.regions?.[0] ?? "us-east-1",
    createdAt: monitor.createdAt ?? new Date().toISOString(),
    projectName: project?.name,
    projectColor: project?.color,
    lastCheckAt: monitor.lastCheckAt ?? null,
    days,
    spark: monitor.spark
  };
}

export function adaptIncident(incident: ApiIncident): Incident {
  const project =
    typeof incident.projectId === "string" ? null : incident.projectId;
  const monitor =
    typeof incident.monitorId === "string" ? null : incident.monitorId;

  return {
    id: idOf(incident),
    monitorId: idOf(incident.monitorId),
    projectId: idOf(incident.projectId),
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    startedAt: incident.startedAt,
    resolvedAt: incident.resolvedAt ?? null,
    durationMin: incident.durationMin ?? null,
    cause: incident.cause ?? "",
    updates: (incident.updates ?? []).map((update) => ({
      at: update.at,
      text: update.text,
      author: update.authorName ?? "StackPulse"
    })),
    projectName: project?.name,
    projectColor: project?.color as Project["color"] | undefined,
    monitorName: monitor?.name
  };
}

export function adaptNotification(
  notification: ApiNotification
): AppNotification {
  return {
    id: idOf(notification),
    type: notification.type,
    title: notification.title,
    body: notification.body ?? "",
    at: notification.createdAt,
    unread: notification.unread ?? !notification.readAt,
    href: notification.href ?? "/app"
  };
}

export function adaptStats(stats: ApiStats) {
  return {
    ...stats,
    avgResponse: Math.round(stats.avgResponse ?? 0),
    uptime: Math.round((stats.uptime ?? 100) * 100) / 100
  };
}

export function adaptSeries(points: ApiSeriesPoint[]): SeriesPoint[] {
  return points.map((point) => ({
    t: new Date(point.t).getTime(),
    v: Math.round(point.v)
  }));
}
