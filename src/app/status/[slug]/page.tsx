import type { Metadata } from "next";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  Gauge,
  Globe2,
  Zap
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { SubscribeBar } from "@/components/status/subscribe-bar";
import { Logo } from "@/components/ui/logo";
import { SeverityTag, StatusPill } from "@/components/ui/pill";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { adaptIncident } from "@/lib/adapters";
import type { ApiStatusPage } from "@/lib/api-types";
import type { Monitor, Project, ProjectColor } from "@/lib/mock-data";
import { serverApi } from "@/lib/server-api";
import { fmt } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Public status",
  description:
    "Live status and incident history powered by StackPulse."
};

function monitorFromStatus(
  project: Project,
  monitor: ApiStatusPage["projects"][number]["monitors"][number]
): Monitor {
  return {
    id: monitor.id,
    projectId: project.id,
    name: monitor.name,
    url: monitor.url,
    method: "GET",
    interval: 60,
    status: monitor.status,
    uptime: monitor.uptime ?? 100,
    avg: monitor.avgMs ?? 0,
    p95: monitor.avgMs ?? 0,
    lastCheckMin: 0,
    ssl: 0,
    region: "us-east-1",
    createdAt: new Date().toISOString(),
    projectName: project.name,
    projectColor: project.color,
    days: monitor.days?.map((day) => ({
      date: new Date(day.at),
      status: day.status,
      uptime: day.uptime
    }))
  };
}

export default async function PublicStatusPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let data: ApiStatusPage;
  try {
    data = await serverApi<ApiStatusPage>(`/status-pages/${slug}`);
  } catch {
    notFound();
  }

  const projects: Project[] = data.projects.map((project) => ({
    id: String(project.id ?? project._id),
    name: project.name,
    slug: project.slug,
    env: project.environment,
    color: project.color as ProjectColor,
    desc: project.description ?? ""
  }));

  const ongoing = data.incidents.ongoing.map(adaptIncident);
  const history = data.incidents.history.map(adaptIncident);
  const summary = data.metrics;
  const warn = summary.openIncidents > 0;
  const org = data.page.org;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-bg">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[460px] w-[min(900px,100vw)] -translate-x-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--sp-mint)_12%,transparent),transparent)] opacity-70"
      />

      <div className="relative z-10 mx-auto max-w-[880px] px-6 pb-20">
        <nav className="flex items-center gap-4 py-5">
          <Logo href="/" />
          <div className="ml-auto hidden items-center gap-1 sm:flex">
            {[
              ["Status", `/status/${slug}`],
              ["History", "#history"],
              ["Systems", "#components"]
            ].map(([label, href], index) => (
              <Link
                key={label}
                href={href}
                className={`rounded-[7px] px-2.5 py-1.5 text-xs ${
                  index === 0
                    ? "bg-panel-2 text-ink"
                    : "text-muted hover:bg-panel-2 hover:text-ink"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
          <ThemeToggle />
          <Link
            href="#subscribe"
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[7px] bg-mint px-2.5 text-[11.5px] font-semibold text-btn-ink"
          >
            <Bell className="size-3.5" />
            Subscribe
          </Link>
        </nav>

        <header className="py-9 text-center sm:py-14">
          <div className="mb-3.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-dim">
            {org} · Public status
          </div>
          <div
            className={`relative mx-auto mb-4 grid size-[66px] place-items-center rounded-full border ${
              warn
                ? "border-amber/25 bg-amber/10 text-amber shadow-[0_0_50px_-10px_color-mix(in_srgb,var(--sp-amber)_40%,transparent)]"
                : "border-up/25 bg-up/10 text-up shadow-[0_0_50px_-10px_color-mix(in_srgb,var(--sp-up)_40%,transparent)]"
            }`}
          >
            {warn ? (
              <AlertTriangle className="size-[27px]" strokeWidth={2} />
            ) : (
              <CheckCircle2 className="size-[27px]" strokeWidth={2} />
            )}
            <span className="animate-status-pulse absolute -inset-2 rounded-full border border-current opacity-15" />
          </div>
          <h1 className="text-[30px] font-semibold tracking-[-0.035em]">
            {warn ? "Active incident" : "All systems operational"}
          </h1>
          <p className="mx-auto mt-2 max-w-[520px] text-[12.5px] leading-relaxed text-muted">
            {warn
              ? "Some services are affected. The team is investigating and will post updates here."
              : "Everything is running smoothly. This page updates from live health checks."}
          </p>
          <p className="mt-2 font-mono text-[10.5px] text-dim">
            <span className="mr-1 inline-block size-1.5 rounded-full bg-up align-middle" />
            Updated from the latest checks · {summary.monitors} monitors
          </p>
          <div id="subscribe">
            <SubscribeBar slug={slug} />
          </div>
        </header>

        {ongoing.map((incident) => {
          const project = projects.find((item) => item.id === incident.projectId);
          const latest = incident.updates[0];
          return (
            <div
              key={incident.id}
              className="mb-4 rounded-xl border border-amber/25 bg-[color-mix(in_srgb,var(--sp-amber)_5%,var(--sp-panel))] p-4"
            >
              <div className="flex flex-wrap items-start gap-3">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber" />
                <div className="min-w-0 flex-1">
                  <strong className="block text-[12.5px] font-medium">
                    {incident.title}
                  </strong>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                    {latest?.text ?? incident.cause}
                  </p>
                  <div className="mt-1.5 font-mono text-[10.5px] text-dim">
                    {project?.name ?? incident.projectName} · {incident.severity} ·
                    started {fmt.ago(incident.startedAt)} · ongoing
                  </div>
                </div>
                {incident.updates.length > 1 ? (
                  <details>
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-[5px] border border-line-2 px-2 py-1 text-[10px] text-muted hover:border-dim hover:text-ink [&::-webkit-details-marker]:hidden">
                      Update history
                      <ChevronDown className="size-3" />
                    </summary>
                    <ol className="mt-3 w-full border-t border-amber/20 pt-3">
                      {incident.updates.map((update, index) => (
                        <li key={`${update.at}-${index}`} className="mb-2.5 last:mb-0">
                          <p className="text-[11px] leading-relaxed text-muted">
                            {update.text}
                          </p>
                          <span className="font-mono text-[9.5px] text-dim">
                            {fmt.ago(update.at)} · {update.author}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </details>
                ) : null}
              </div>
            </div>
          );
        })}

        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {[
            {
              icon: <Gauge className="size-3" />,
              label: "90-day uptime",
              value: summary.uptime.toFixed(2) + "%",
              foot: "Across all systems"
            },
            {
              icon: <Zap className="size-3" />,
              label: "Avg response",
              value: summary.avgResponse + " ms",
              foot: "Median across monitors"
            },
            {
              icon: <Activity className="size-3" />,
              label: "Monitors",
              value: String(summary.monitors),
              foot: `${summary.openIncidents} open incidents`
            }
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-[10px] border border-line bg-panel/85 px-3.5 py-3"
            >
              <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.07em] text-dim">
                {metric.icon}
                {metric.label}
              </span>
              <strong className="mt-1 block text-[19px] font-semibold tracking-[-0.035em]">
                {metric.value}
              </strong>
              <em className="text-[9.5px] not-italic text-dim">{metric.foot}</em>
            </div>
          ))}
        </div>

        <div id="components" className="mb-3 mt-8 flex items-baseline justify-between gap-2.5">
          <h2 className="text-sm font-semibold">Systems</h2>
          <span className="text-[10px] text-dim">90-day history · powered by live checks</span>
        </div>

        <div className="flex flex-col gap-3">
          {data.projects.map((apiProject, index) => {
            const project = projects[index];
            const monitors = apiProject.monitors.map((monitor) =>
              monitorFromStatus(project, monitor)
            );
            if (!monitors.length) return null;
            const active = monitors.filter((monitor) => monitor.status !== "paused");
            const uptime =
              active.reduce((sum, monitor) => sum + monitor.uptime, 0) /
              (active.length || 1);

            return (
              <section
                key={project.id}
                className="overflow-hidden rounded-card border border-line bg-panel"
              >
                <div className="flex items-center justify-between gap-3 border-b border-line bg-panel-2/50 px-4 py-3">
                  <h3 className="flex items-center gap-2 text-xs font-semibold">
                    <span
                      className={`size-2 rounded-[3px] ${
                        project.color === "mint"
                          ? "bg-mint"
                          : project.color === "blue"
                            ? "bg-blue"
                            : project.color === "violet"
                              ? "bg-violet"
                              : project.color === "amber"
                                ? "bg-amber"
                                : "bg-paused"
                      }`}
                    />
                    {project.name}
                  </h3>
                  <div className="flex gap-4 text-[9.5px] text-dim">
                    <span>
                      Uptime
                      <strong className="block font-mono text-[10.5px] font-medium text-muted">
                        {uptime.toFixed(2)}%
                      </strong>
                    </span>
                    <span>
                      Monitors
                      <strong className="block font-mono text-[10.5px] font-medium text-muted">
                        {monitors.length}
                      </strong>
                    </span>
                  </div>
                </div>
                {monitors.map((monitor) => (
                  <div
                    key={monitor.id}
                    className="flex flex-wrap items-center gap-3 border-t border-line/65 px-4 py-3 first:border-t-0 sm:flex-nowrap"
                  >
                    <div className="w-full min-w-0 sm:w-[190px] sm:shrink-0">
                      <strong className="block truncate text-xs font-medium">
                        {monitor.name}
                      </strong>
                      <span className="block truncate font-mono text-[10px] text-dim">
                        {monitor.url.replace(/^https?:\/\//, "")}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <UptimeBars monitor={monitor} days={90} compact />
                    </div>
                    <span className="w-14 shrink-0 text-right font-mono text-[10.5px] text-muted">
                      {monitor.uptime.toFixed(2)}%
                    </span>
                    <div className="w-[92px] shrink-0">
                      <StatusPill status={monitor.status} className="w-full justify-center" />
                    </div>
                  </div>
                ))}
              </section>
            );
          })}
        </div>

        <div id="history" className="mb-3 mt-8 flex items-baseline justify-between gap-2.5">
          <h2 className="text-sm font-semibold">Incident history</h2>
          <span className="text-[11px] text-muted">
            Last 10 resolved <ArrowUpRight className="inline size-2.5" />
          </span>
        </div>

        <div className="overflow-hidden rounded-card border border-line bg-panel">
          {history.map((incident) => {
            const project = projects.find((item) => item.id === incident.projectId);
            return (
              <div
                key={incident.id}
                className="flex flex-wrap items-start gap-3 border-b border-line px-4 py-3 last:border-b-0"
              >
                <SeverityTag severity={incident.severity} className="mt-0.5" />
                <div className="min-w-0 flex-1">
                  <strong className="block text-[11.5px] font-medium">
                    {incident.title}
                  </strong>
                  <span className="mt-0.5 block text-[10.5px] text-dim">
                    {project?.name ?? incident.projectName} · lasted{" "}
                    {fmt.duration(incident.durationMin)} ·{" "}
                    {incident.cause.split(".")[0]}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-dim">
                  {incident.resolvedAt ? fmt.date(incident.resolvedAt, true) : "—"}
                </span>
                <StatusPill status="resolved" />
              </div>
            );
          })}
          {!history.length ? (
            <div className="px-4 py-8 text-center text-xs text-dim">
              No public incidents yet.
            </div>
          ) : null}
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[10.5px] text-dim">
          <div className="flex items-center gap-2">
            <Logo href="/" compact />
            <span className="ml-1">Status page for {org}</span>
          </div>
          <div className="flex items-center gap-3.5">
            <span>
              <Globe2 className="mr-1 inline size-3" /> {data.page.name}
            </span>
            <Link href="/" className="text-muted hover:text-ink">
              Powered by StackPulse
            </Link>
            <Link href="/app" className="text-muted hover:text-ink">
              Owner dashboard
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
