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
import { Sparkline } from "@/components/charts/sparkline";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MONITORS,
  USER,
  openIncidents,
  sparklineValues,
  stats
} from "@/lib/mock-data";
import { fmt } from "@/lib/format";

const PRIORITY: Record<string, number> = {
  down: 0,
  degraded: 1,
  up: 2,
  paused: 3
};

export default function DashboardPage() {
  const summary = stats();
  const featured = [...MONITORS]
    .sort((a, b) => PRIORITY[a.status] - PRIORITY[b.status])
    .slice(0, 5);
  const open = openIncidents();

  return (
    <>
      <PageHead
        eyebrow={
          <>
            <span className="live-dot size-1.5 rounded-full bg-mint" />
            Live overview
          </>
        }
        title={`Good morning, ${USER.name.split(" ")[0]}`}
        sub={`${summary.total} monitors across 5 projects · ${fmt.int(
          summary.checksToday
        )} checks today`}
        actions={
          <>
            <Link
              href="/status/atlas-labs"
              className={buttonVariants({ variant: "outline" })}
            >
              <Globe2 className="size-4" />
              View status page
            </Link>
            <Link href="/app/monitors" className={buttonVariants()}>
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
              {MONITORS.find((m) => m.status === "down")?.name} is down.
            </strong>{" "}
            {open[0]?.title} · {open[0] ? fmt.since(open[0].startedAt) : "just now"}{" "}
            ongoing ·{" "}
            <Link href="/app/incidents" className="underline underline-offset-2">
              Open incident
            </Link>
          </div>
          <Link
            href="/status/atlas-labs"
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
            value: "+1 this week",
            tone: "up",
            icon: <TrendingUp className="size-3" />
          }}
          foot={`· ${summary.degraded} degraded`}
          spark={[7, 8, 8, 7, 8, 8, 9, 8]}
        />
        <StatCard
          icon={<Gauge className="size-3.5" />}
          label="30-day uptime"
          value={summary.uptime.toFixed(2)}
          suffix="%"
          delta={{
            value: "+0.02%",
            tone: "up",
            icon: <TrendingUp className="size-3" />
          }}
          foot="vs last month"
          spark={sparklineValues("uptime")}
        />
        <StatCard
          icon={<Zap className="size-3.5" />}
          label="Avg response"
          value={summary.avgResponse}
          suffix="ms"
          delta={{
            value: "12%",
            tone: "up",
            icon: <TrendingDown className="size-3" />
          }}
          foot="faster · p95 1.24 s"
          spark={sparklineValues("response")}
          sparkColor="var(--sp-blue)"
        />
        <StatCard
          icon={<AlertTriangle className="size-3.5" />}
          label="Open incidents"
          value={summary.openIncidents}
          delta={{
            value: `${summary.openIncidents} ongoing`,
            tone: "down",
            icon: <Bell className="size-3" />
          }}
          foot="· 2 resolved 7d"
          spark={sparklineValues("incidents")}
          sparkColor="var(--sp-down)"
        />
      </div>

      <div className="mt-3.5 grid gap-3.5 xl:grid-cols-[minmax(0,1.68fr)_minmax(300px,1fr)]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <ResponsePanel />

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
            </div>
            <CardFooter>
              <span>Showing {featured.length} of {summary.total} monitors</span>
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
            <IncidentFeed />
          </section>

          <section className="card">
            <CardHeader className="py-4">
              <div>
                <CardTitle>Public status page</CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  status.atlas.dev
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-up/10 px-2 py-0.5 text-[10.5px] font-medium text-up">
                <i className="size-1.5 rounded-full bg-current" /> Live
              </span>
            </CardHeader>
            <CardBody className="p-4">
              <StatusPreview />
            </CardBody>
          </section>

          <section className="rounded-card border border-mint/20 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--sp-mint)_5%,var(--sp-panel)),var(--sp-panel))] p-4">
            <div className="flex items-center gap-2 text-[12px] font-semibold">
              <CheckCircle2 className="size-4 text-mint" />
              All checks running
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-dim">
              11 active monitors · 3 probe regions · checks every 30s–10m.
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
