import type { Metadata } from "next";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  FolderKanban,
  Gauge,
  Globe2,
  Plus,
  Radio,
  Shield,
  Zap
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IncidentCard } from "@/components/app/incident-card";
import { MonitorChart } from "@/components/app/monitor-chart";
import { MonitorRow } from "@/components/app/monitor-row";
import { SummaryTile } from "@/components/app/page-head";
import { ProjectSettingsForm } from "@/components/app/project-settings-form";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EnvBadge, StatusPill } from "@/components/ui/pill";
import {
  adaptIncident,
  adaptMonitor,
  adaptProject,
  adaptSeries
} from "@/lib/adapters";
import type {
  ApiProjectDetail,
  ApiSeriesPoint
} from "@/lib/api-types";
import { fmt } from "@/lib/format";
import {
  getOptional,
  getSession,
  serverApi,
  ServerApiError
} from "@/lib/server-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project",
  description: "Project monitors, analytics and incident history."
};

export default async function ProjectDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let detail: ApiProjectDetail;
  try {
    detail = await serverApi<ApiProjectDetail>(`/projects/${id}`);
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) notFound();
    throw error;
  }

  const session = await getSession();
  const project = adaptProject(detail.project);
  const monitors = detail.monitors.map((monitor) =>
    adaptMonitor(monitor, [project])
  );
  const incidents = detail.incidents.map(adaptIncident);
  const open = incidents.filter((incident) => incident.status === "ongoing");
  const active = monitors.filter((monitor) => monitor.status !== "paused");
  const uptime =
    active.length > 0
      ? active.reduce((sum, monitor) => sum + monitor.uptime, 0) / active.length
      : 100;
  const avg =
    active.length > 0
      ? Math.round(
          active.reduce((sum, monitor) => sum + monitor.avg, 0) / active.length
        )
      : 0;
  const down = monitors.filter((monitor) => monitor.status === "down").length;
  const degraded = monitors.filter(
    (monitor) => monitor.status === "degraded"
  ).length;
  const health =
    monitors.length === 0
      ? { status: "paused" as const, label: "No monitors yet" }
      : down > 0
        ? { status: "down" as const, label: `${down} monitor down` }
        : degraded > 0
          ? { status: "degraded" as const, label: "Degraded performance" }
          : { status: "up" as const, label: "All systems operational" };

  const chartMonitor = monitors[0];
  const seriesRaw = chartMonitor
    ? await getOptional<ApiSeriesPoint[]>(
        `/monitors/${chartMonitor.id}/series?range=24h`,
        []
      )
    : [];
  const series = adaptSeries(seriesRaw);
  const statusSlug = session?.workspace.slug ?? "atlas-labs";

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/app/projects"
            className="mb-2 inline-flex items-center gap-1.5 text-[11.5px] text-dim hover:text-muted"
          >
            <ArrowLeft className="size-3.5" />
            Projects
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="grid size-[34px] place-items-center rounded-[9px] border"
              style={{
                color: `var(--sp-${project.color === "slate" ? "paused" : project.color})`,
                borderColor: `color-mix(in srgb, var(--sp-${project.color === "slate" ? "paused" : project.color}) 20%, var(--sp-line))`,
                background: `color-mix(in srgb, var(--sp-${project.color === "slate" ? "paused" : project.color}) 10%, var(--sp-panel-2))`
              }}
            >
              <FolderKanban className="size-[17px]" />
            </span>
            <h1 className="text-[25px] font-semibold tracking-[-0.035em]">
              {project.name}
            </h1>
            <EnvBadge env={project.env} />
            <StatusPill status={health.status} label={health.label} />
          </div>
          <p className="mt-1 text-[13px] text-muted">
            {project.desc || "No description yet."}{" "}
            <span className="text-dim">·</span>{" "}
            <span className="font-mono text-[11px] text-dim">/{project.slug}</span>
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Link
            href={`/status/${statusSlug}`}
            className={buttonVariants({ variant: "outline" })}
          >
            <Globe2 className="size-4" />
            Status page
          </Link>
          <Link
            href={`/app/monitors?new=1&project=${project.id}`}
            className={buttonVariants()}
          >
            <Plus className="size-4" />
            Add monitor
          </Link>
        </div>
      </div>

      <div className="mb-3.5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <SummaryTile
          icon={<Radio className="size-3" />}
          label="Monitors"
          value={monitors.length}
          foot={`${active.length} actively checking`}
        />
        <SummaryTile
          icon={<Gauge className="size-3" />}
          label="Uptime 30d"
          value={monitors.length ? uptime.toFixed(2) : "—"}
          suffix={monitors.length ? "%" : undefined}
          foot="Target 99.90%"
        />
        <SummaryTile
          icon={<Zap className="size-3" />}
          label="Avg response"
          value={monitors.length ? avg : "—"}
          suffix={monitors.length ? "ms" : undefined}
          foot="Across active monitors"
        />
        <SummaryTile
          icon={<AlertTriangle className="size-3" />}
          label="Incidents"
          value={open.length}
          suffix="open"
          valueClassName={open.length ? "text-down" : undefined}
          foot={`${incidents.length - open.length} resolved all time`}
        />
      </div>

      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-3.5">
          {chartMonitor ? (
            <MonitorChart
              monitorId={chartMonitor.id}
              status={chartMonitor.status}
              initialData={series}
            />
          ) : (
            <Card>
              <CardBody className="py-10 text-center text-xs text-dim">
                Add a monitor to see response-time analytics.
              </CardBody>
            </Card>
          )}

          <section className="card overflow-hidden">
            <CardHeader className="py-4">
              <div>
                <CardTitle>
                  Monitors <span className="font-normal text-dim">{monitors.length}</span>
                </CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  Status, uptime bars and last check time
                </p>
              </div>
              <Link
                href={`/app/monitors?new=1&project=${project.id}`}
                className="text-[11.5px] font-medium text-mint hover:underline"
              >
                Add monitor
              </Link>
            </CardHeader>
            {monitors.length ? (
              monitors.map((monitor) => (
                <MonitorRow key={monitor.id} monitor={monitor} />
              ))
            ) : (
              <CardBody className="py-10 text-center text-xs text-dim">
                No monitors yet. Add your first endpoint to start checking it.
              </CardBody>
            )}
          </section>

          <section className="card">
            <CardHeader className="py-4">
              <div>
                <CardTitle>
                  Incidents <span className="font-normal text-dim">{incidents.length}</span>
                </CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  Automatically created when checks fail
                </p>
              </div>
              <Link
                href="/app/incidents"
                className="text-[11.5px] font-medium text-muted hover:text-mint"
              >
                All incidents
              </Link>
            </CardHeader>
            <CardBody className="flex flex-col gap-2.5">
              {incidents.slice(0, 5).map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))}
              {!incidents.length ? (
                <p className="py-6 text-center text-xs text-dim">
                  No incidents recorded for this project.
                </p>
              ) : null}
            </CardBody>
          </section>

          <div id="settings">
            <ProjectSettingsForm project={detail.project} />
          </div>
        </div>

        <aside className="flex flex-col gap-3.5">
          <Card>
            <CardHeader className="py-3.5">
              <CardTitle>Project info</CardTitle>
            </CardHeader>
            <CardBody className="pt-1.5">
              {[
                ["Project ID", project.id],
                ["Slug", `/${project.slug}`],
                ["Monitors", String(monitors.length)],
                ["Check frequency", "30s – 10m"],
                ["Probe regions", "3 regions"],
                ["Environment", project.env]
              ].map(([label, value], index) => (
                <div
                  key={label}
                  className={`flex items-center justify-between gap-3 py-2.5 text-[11.5px] ${
                    index > 0 ? "border-t border-line/65" : ""
                  }`}
                >
                  <span className="text-dim">{label}</span>
                  <strong className="max-w-[170px] truncate text-right font-mono text-[10.5px] font-medium text-muted">
                    {value}
                  </strong>
                </div>
              ))}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["us-east-1", "us-west-2", "eu-west-1"].map((region) => (
                  <span
                    key={region}
                    className="inline-flex items-center gap-1 rounded-[4px] border border-line bg-panel-2 px-1.5 py-0.5 font-mono text-[9.5px] text-muted"
                  >
                    <i className="size-1 rounded-full bg-up" />
                    {region}
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Shield className="size-3.5 text-mint" />
                Status page
              </div>
              <p className="text-[11px] leading-relaxed text-dim">
                This project appears on the public status page. Anyone with the
                link can follow updates.
              </p>
              <Link
                href={`/status/${statusSlug}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Open public page
                <ArrowUpRight className="size-3" />
              </Link>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <CardTitle>Reliability</CardTitle>
            </CardHeader>
            <CardBody className="pt-3">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="text-dim">Open incidents</span>
                <strong className={open.length ? "text-down" : "text-up"}>
                  {open.length}
                </strong>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11.5px]">
                <span className="text-dim">Degraded monitors</span>
                <strong className={degraded ? "text-deg" : "text-up"}>
                  {degraded}
                </strong>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11.5px]">
                <span className="text-dim">Last incident</span>
                <strong className="font-mono text-[10.5px] text-muted">
                  {incidents[0] ? fmt.ago(incidents[0].startedAt) : "None"}
                </strong>
              </div>
            </CardBody>
          </Card>
        </aside>
      </div>
    </>
  );
}
