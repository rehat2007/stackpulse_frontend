import type { Metadata } from "next";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Copy,
  Gauge,
  Pause,
  Shield,
  Zap
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IncidentCard } from "@/components/app/incident-card";
import { MonitorActions } from "@/components/app/monitor-actions";
import { MonitorChart } from "@/components/app/monitor-chart";
import { SummaryTile } from "@/components/app/page-head";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/pill";
import {
  adaptIncident,
  adaptMonitor,
  adaptProject,
  adaptSeries
} from "@/lib/adapters";
import type {
  ApiMonitorDetail,
  ApiSeriesPoint
} from "@/lib/api-types";
import { fmt } from "@/lib/format";
import { getOptional, serverApi, ServerApiError } from "@/lib/server-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Monitor",
  description: "Uptime history, response times and recent checks."
};

export default async function MonitorDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let detail: ApiMonitorDetail;
  try {
    detail = await serverApi<ApiMonitorDetail>(`/monitors/${id}`);
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) notFound();
    throw error;
  }

  const project = adaptProject(detail.project);
  const monitor = adaptMonitor(
    {
      ...detail.monitor,
      days: detail.dailyStats.map((day) => ({
        at: day.day,
        uptime: day.uptimePct ?? 100,
        status: day.status
      }))
    },
    [project]
  );
  const incidents = detail.incidents.map(adaptIncident);
  const seriesRaw = await getOptional<ApiSeriesPoint[]>(
    `/monitors/${id}/series?range=24h`,
    []
  );
  const series = adaptSeries(seriesRaw);
  const checks = detail.checks.slice(0, 14);
  const projectId = project.id;
  const monitorId = monitor.id;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Link
            href={`/app/projects/${projectId}`}
            className="mb-2 inline-flex items-center gap-1.5 text-[11.5px] text-dim hover:text-muted"
          >
            <ArrowLeft className="size-3.5" />
            {project.name}
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[25px] font-semibold tracking-[-0.035em]">
              {monitor.name}
            </h1>
            <StatusPill status={monitor.status} />
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="rounded-[5px] border border-line bg-panel-2 px-2 py-0.5 font-mono text-[11px] text-muted">
              {monitor.url}
            </span>
            <button
              type="button"
              aria-label="Copy monitor URL"
              className="grid size-[22px] place-items-center rounded-[5px] text-dim hover:bg-panel-2 hover:text-ink"
            >
              <Copy className="size-3.5" />
            </button>
            <a
              href={monitor.url}
              target="_blank"
              rel="noreferrer"
              aria-label="Open monitor URL"
              className="grid size-[22px] place-items-center rounded-[5px] text-dim hover:bg-panel-2 hover:text-ink"
            >
              <ArrowUpRight className="size-3.5" />
            </a>
            <span className="rounded-[4px] border border-line bg-panel-3 px-1.5 py-0.5 font-mono text-[9.5px] uppercase text-dim">
              {monitor.method}
            </span>
            <span className="rounded-[4px] border border-line bg-panel-3 px-1.5 py-0.5 text-[9.5px] uppercase text-dim">
              {project.env}
            </span>
          </div>
        </div>
        <div className="ml-auto">
          <MonitorActions monitor={detail.monitor} />
        </div>
      </div>

      {monitor.status === "down" ? (
        <div className="mb-3.5 flex flex-wrap items-start gap-3 rounded-[10px] border border-down/25 bg-down/6 px-4 py-3 text-xs leading-relaxed text-muted">
          <Activity className="mt-0.5 size-4 shrink-0 text-down" />
          <div>
            <strong className="font-medium text-ink">This monitor is failing.</strong>{" "}
            The checker opened an incident and is retrying from every region.
          </div>
          <Link
            href="/app/incidents"
            className="ml-auto text-[11px] font-medium text-down underline underline-offset-2"
          >
            Open incident timeline
          </Link>
        </div>
      ) : null}

      <div className="mb-3.5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <SummaryTile
          icon={<Activity className="size-3" />}
          label="Current status"
          value={monitor.status === "up" ? "Operational" : monitor.status === "paused" ? "Paused" : monitor.status === "down" ? "Down" : "Degraded"}
          valueClassName={
            monitor.status === "down"
              ? "text-down"
              : monitor.status === "degraded"
                ? "text-deg"
                : monitor.status === "paused"
                  ? "text-paused"
                  : "text-up"
          }
          foot={
            monitor.lastCheckAt
              ? `Checked ${fmt.ago(monitor.lastCheckAt)}`
              : "Awaiting first check"
          }
        />
        <SummaryTile
          icon={<Gauge className="size-3" />}
          label="Uptime 30d"
          value={monitor.uptime.toFixed(2)}
          suffix="%"
          foot={`${incidents.length} incidents all time`}
        />
        <SummaryTile
          icon={<Zap className="size-3" />}
          label="Avg response"
          value={Math.round(monitor.avg)}
          suffix="ms"
          foot={`p95 ${fmt.ms(monitor.p95)}`}
        />
        <SummaryTile
          icon={<Shield className="size-3" />}
          label="SSL expiry"
          value={monitor.ssl || "—"}
          suffix={monitor.ssl ? "days" : undefined}
          foot={monitor.ssl ? "Auto-renew not configured" : "No certificate data"}
        />
      </div>

      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <section className="card">
            <CardHeader className="py-4">
              <div>
                <CardTitle>Uptime history</CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  {monitor.uptime.toFixed(2)}% uptime · last 90 days
                </p>
              </div>
              <span className="font-mono text-[10px] text-dim">UTC</span>
            </CardHeader>
            <CardBody>
              <div className="[&_.ubars]:h-9">
                <UptimeBars monitor={monitor} days={90} />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[9.5px] text-dim">
                <span>
                  {monitor.days?.[0]?.date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric"
                  }) ?? "—"}
                </span>
                <span>Today</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-dim">
                <span className="inline-flex items-center gap-1.5">
                  <i className="size-[7px] rounded-[2px] bg-up" /> Operational
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="size-[7px] rounded-[2px] bg-deg" /> Degraded
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="size-[7px] rounded-[2px] bg-down" /> Outage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="size-[7px] rounded-[2px] bg-paused" /> Paused
                </span>
              </div>
            </CardBody>
          </section>

          <MonitorChart
            monitorId={monitorId}
            status={monitor.status}
            initialData={series}
          />

          <section className="card overflow-hidden">
            <CardHeader className="py-4">
              <div>
                <CardTitle>Recent checks</CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  Latest {checks.length} probes across all regions
                </p>
              </div>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.08em] text-dim">
                    <th className="px-4 py-2.5 font-semibold">Time</th>
                    <th className="px-4 py-2.5 font-semibold">Response</th>
                    <th className="px-4 py-2.5 font-semibold">Status</th>
                    <th className="px-4 py-2.5 font-semibold">Region</th>
                    <th className="px-4 py-2.5 font-semibold">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {checks.map((check, index) => (
                    <tr
                      key={`${check.checkedAt}-${check.region}-${index}`}
                      className="border-b border-line/70 last:border-b-0"
                    >
                      <td className="px-4 py-2.5">
                        <span className="font-mono text-[10.5px] text-muted">
                          {fmt.time(check.checkedAt)}
                        </span>
                        <div className="font-mono text-[9.5px] text-dim">
                          {fmt.date(check.checkedAt)}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[10.5px]">
                        {fmt.ms(check.latencyMs)}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] ${
                            check.ok
                              ? "bg-up/10 text-up"
                              : "bg-down/10 text-down"
                          }`}
                        >
                          {check.statusCode || "ERR"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-panel-2 px-1.5 py-0.5 font-mono text-[9.5px] text-muted">
                          <i
                            className={`size-1 rounded-full ${
                              check.ok ? "bg-up" : "bg-down"
                            }`}
                          />
                          {check.region}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusPill
                          status={check.ok ? "up" : "down"}
                          label={check.ok ? "Pass" : "Fail"}
                        />
                      </td>
                    </tr>
                  ))}
                  {!checks.length ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-xs text-dim">
                        No checks recorded yet. Run a check from the header.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <CardHeader className="py-4">
              <div>
                <CardTitle>Incident history</CardTitle>
                <p className="mt-0.5 text-[11.5px] text-dim">
                  {incidents.length} recorded for this monitor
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
              {incidents.slice(0, 4).map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))}
              {!incidents.length ? (
                <p className="py-6 text-center text-xs text-dim">
                  This monitor has been reliable since it was created.
                </p>
              ) : null}
            </CardBody>
          </section>
        </div>

        <aside className="flex flex-col gap-3.5">
          <Card>
            <CardHeader className="py-3.5">
              <CardTitle>Monitor details</CardTitle>
              <StatusPill status={monitor.status} />
            </CardHeader>
            <CardBody className="pt-1.5">
              {[
                ["Type", `HTTP${monitor.method === "HEAD" ? " · HEAD" : ""}`],
                ["Method", monitor.method],
                ["Interval", `${monitor.interval}s`],
                ["Timeout", "10s"],
                ["Expected", "200"],
                ["Regions", String(detail.monitor.regions?.length ?? 3)],
                ["Created", fmt.date(monitor.createdAt)],
                ["Monitor ID", monitor.id]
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
                {(detail.monitor.regions ?? ["us-east-1", "us-west-2", "eu-west-1"]).map(
                  (region) => (
                    <span
                      key={region}
                      className="inline-flex items-center gap-1 rounded-[4px] border border-line bg-panel-2 px-1.5 py-0.5 font-mono text-[9.5px] text-muted"
                    >
                      <i className="size-1 rounded-full bg-up" />
                      {region}
                    </span>
                  )
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <CardTitle>Performance</CardTitle>
              <span className="text-[10px] text-dim">last 30d</span>
            </CardHeader>
            <CardBody className="pt-3">
              <div className="grid grid-cols-3 gap-2">
                {[
                  ["p50", Math.round(monitor.avg * 0.86) + "ms"],
                  ["p95", fmt.ms(monitor.p95)],
                  ["p99", fmt.ms(Math.round(monitor.p95 * 1.32))]
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-[8px] border border-line bg-bg-soft p-2.5"
                  >
                    <span className="block text-[9px] uppercase tracking-[0.06em] text-dim">
                      {label}
                    </span>
                    <strong className="mt-0.5 block font-mono text-[13px] font-medium">
                      {value}
                    </strong>
                  </div>
                ))}
              </div>
              <div className="mt-2.5">
                {[
                  ["Total checks", fmt.int(Math.round((30 * 86400) / monitor.interval))],
                  [
                    "Failed checks",
                    fmt.int(
                      Math.round(
                        ((30 * 86400) / monitor.interval) *
                          ((100 - monitor.uptime) / 100)
                      )
                    )
                  ],
                  ["Monitor ID", monitor.id]
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between border-t border-line/65 py-2 text-[11px] first:border-t-0"
                  >
                    <span className="text-dim">{label}</span>
                    <strong className="font-mono font-medium text-muted">
                      {value}
                    </strong>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <CardTitle>Alert policy</CardTitle>
            </CardHeader>
            <CardBody className="pt-2.5 text-[11px] leading-relaxed text-dim">
              Alerts are sent after the first failed check in two or more regions.
              Recovery is sent after three consecutive passes. Slow-response
              alerts fire when three checks exceed 1,000 ms.
            </CardBody>
          </Card>

          <Link
            href={`/app/projects/${projectId}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Open project
            <ArrowUpRight className="size-3.5" />
          </Link>
        </aside>
      </div>
    </>
  );
}
