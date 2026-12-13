import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  Gauge,
  Globe2,
  Plus,
  Radio,
  TrendingDown,
  TrendingUp,
  Zap
} from "lucide-react";
import Link from "next/link";
import { IncidentFeed } from "@/components/app/incident-feed";
import { MonitorRow } from "@/components/app/monitor-row";
import { PageHead } from "@/components/app/page-head";
import { ResponsePanel } from "@/components/app/response-panel";
import { StatCard } from "@/components/app/stat-card";
import { StatusPreview } from "@/components/app/status-preview";
import { buttonVariants } from "@/components/ui/button";
import { CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { serverApi } from "@/lib/server-api";
import { getSession } from "@/lib/server-api";
import {
  adaptIncident,
  adaptMonitor,
  adaptProject,
  adaptSeries,
  adaptStats
} from "@/lib/adapters";
import type {
  ApiIncident,
  ApiMonitor,
  ApiProject,
  ApiSeriesPoint,
  ApiStats
} from "@/lib/api-types";
import type { Range } from "@/lib/mock-data";
import { fmt } from "@/lib/format";

const PRIORITY: Record<string, number> = {
  down: 0,
  degraded: 1,
  up: 2,
  paused: 3
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [session, statsRaw, monitorsRaw, incidentsRaw, projectsRaw, s24, s7, s30] =
    await Promise.all([
      getSession(),
      serverApi<ApiStats>("/stats"),
      serverApi<ApiMonitor[]>("/monitors"),
      serverApi<ApiIncident[]>("/incidents?window=30"),
      serverApi<ApiProject[]>("/projects"),
      serverApi<ApiSeriesPoint[]>("/stats/series?range=24h"),
      serverApi<ApiSeriesPoint[]>("/stats/series?range=7d"),
      serverApi<ApiSeriesPoint[]>("/stats/series?range=30d")
    ]);

  if (!session) return null;

  const summary = adaptStats(statsRaw);
  const projects = projectsRaw.map(adaptProject);
  const monitors = monitorsRaw.map((monitor) => adaptMonitor(monitor, projects));
  const incidents = incidentsRaw.map(adaptIncident);
  const featured = [...monitors]
    .sort((a, b) => PRIORITY[a.status] - PRIORITY[b.status])
    .slice(0, 5);
  const open = incidents.filter((incident) => incident.status === "ongoing");
  const firstName = session.user.name.split(" ")[0];
  const statusSlug = session.workspace.slug;
  const series = {
    "24h": adaptSeries(s24),
    "7d": adaptSeries(s7),
    "30d": adaptSeries(s30)
  } satisfies Record<Range, ReturnType<typeof adaptSeries>>;

  return (
    <>
      <PageHead
        eyebrow={
          <>
            <span className="live-dot size-1.5 rounded-full bg-mint" />
            Live overview
          </>
        }
        title={`Good morning, ${firstName}`}
        sub={`${summary.total} monitors across ${summary.projects} projects · ${fmt.int(
          summary.checksToday
        )} checks today`}
        actions={
          <>
            <Link
              href={`/status/${statusSlug}`}
              className={buttonVariants({ variant: "outline" })}
            >
              <Globe2 className="size-4" />
              View status page
            </Link>
            <Link href="/app/monitors?new=1" className={buttonVariants()}>
              <Plus className="size-4" />
              Add monitor
            </Link>
          </>
        }
      />

      {summary.down > 0 ? (
        <div className="mb-3.5 flex flex-wrap items-start gap-3 rounded-[10px] border border-down/25 bg-down/6 px-4 py-3 text-xs leading-relaxed text-muted">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-down" />
          <div>
            <strong className="font-medium text-ink">
              {monitors.find((monitor) => monitor.status === "down")?.name ??
                "A monitor"}{" "}
              is down.
            </strong>{" "}
            {open[0]?.title ?? "Checks are failing"}{" "}
            {open[0] ? `· ${fmt.since(open[0].startedAt)} ongoing` : ""} ·{" "}
            <Link href="/app/incidents" className="underline underline-offset-2">
              Open incident
            </Link>
          </div>
          <Link
            href={`/status/${statusSlug}`}
            className="ml-auto hidden text-[11px] font-medium text-muted underline underline-offset-2 sm:inline"
          >
            Status page
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={<Radio className="size-3.5" />}
          label="Monitors up"
          value={summary.up}
          suffix={`/ ${summary.total}`}
          delta={{
            value: summary.down ? `${summary.down} down` : "All healthy",
            tone: summary.down ? "down" : "up",
            icon: <TrendingUp className="size-3" />
          }}
          foot={`· ${summary.degraded} degraded`}
          spark={monitors.map((monitor) => monitor.uptime).slice(-12)}
        />
        <StatCard
          icon={<Gauge className="size-3.5" />}
          label="30-day uptime"
          value={summary.uptime.toFixed(2)}
          suffix="%"
          delta={{
            value: "Workspace average",
            tone: "up",
            icon: <TrendingUp className="size-3" />
          }}
          foot="across active monitors"
          spark={series["7d"].map((point) => point.v).slice(-12)}
        />
        <StatCard
          icon={<Zap className="size-3.5" />}
          label="Avg response"
          value={summary.avgResponse}
          suffix="ms"
          delta={{
            value: "p95 " + fmt.ms(summary.p95),
            tone: "warn",
            icon: <TrendingDown className="size-3" />
          }}
          foot="live from checks"
          spark={series["24h"].map((point) => point.v).slice(-12)}
          sparkColor="var(--sp-blue)"
        />
        <StatCard
          icon={<AlertTriangle className="size-3.5" />}
          label="Open incidents"
          value={summary.openIncidents}
          delta={{
            value: `${summary.openIncidents} ongoing`,
            tone: summary.openIncidents ? "down" : "up",
            icon: <Bell className="size-3" />
          }}
          foot="· 30-day window"
          spark={incidents.slice(0, 12).map((incident) => (incident.status === "ongoing" ? 3 : 1))}
          sparkColor="var(--sp-down)"
        />
      </div>

      <div className="mt-3.5 grid gap-3.5 xl:grid-cols-[minmax(0,1.68fr)_minmax(300px,1fr)]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <ResponsePanel
            series={series}
            avgResponse={summary.avgResponse}
            p95={summary.p95}
            checksToday={summary.checksToday}
            activeMonitors={summary.total - summary.paused}
          />

          <section className="card">
            <CardHeader className="py-4">
              <div>
                <CardTitle>Monitors</CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  Live status across your projects
                </p>
              </div>
              <Link
                href="/app/monitors"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <div>
              {featured.map((monitor) => (
                <MonitorRow key={monitor.id} monitor={monitor} />
              ))}
              {!featured.length ? (
                <div className="px-5 py-10 text-center text-[12px] text-dim">
                  No monitors yet. Add your first endpoint to start checking.
                </div>
              ) : null}
            </div>
            <CardFooter>
              <span>
                Showing {featured.length} of {summary.total} monitors
              </span>
              <Link
                href="/app/monitors"
                className="text-[11.5px] font-medium text-muted hover:text-mint"
              >
                All monitors
              </Link>
            </CardFooter>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-3.5">
          <section className="card">
            <CardHeader className="py-4">
              <div>
                <CardTitle>Recent incidents</CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  Auto-detected by health checks
                </p>
              </div>
              <Link
                href="/app/incidents"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                View all
              </Link>
            </CardHeader>
            <IncidentFeed incidents={incidents} />
          </section>

          <section className="card">
            <CardHeader className="py-4">
              <div>
                <CardTitle>Public status page</CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  status.stackpulse.dev/{statusSlug}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-up/10 px-2 py-0.5 text-[10.5px] font-medium text-up">
                <i className="size-1.5 rounded-full bg-current" /> Live
              </span>
            </CardHeader>
            <div className="p-4">
              <StatusPreview
                monitor={monitors[0]}
                uptime={summary.uptime}
                openIncidents={summary.openIncidents}
                slug={statusSlug}
                name={session.workspace.name}
              />
            </div>
          </section>

          <section className="rounded-card border border-mint/20 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--sp-mint)_5%,var(--sp-panel)),var(--sp-panel))] p-4">
            <div className="flex items-center gap-2 text-[12px] font-semibold">
              <CheckCircle2 className="size-4 text-mint" />
              {summary.down ? "Some checks failing" : "All checks running"}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-dim">
              {summary.total - summary.paused} active monitors ·{" "}
              {monitors[0]?.region ?? "3 regions"} · checks every 30s–10m.
            </p>
            <Link
              href="/app/monitors"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-mint"
            >
              Inspect monitors
              <ArrowUpRight className="size-3" />
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
