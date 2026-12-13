import {
  Activity,
  ChevronRight,
  Clock,
  Download,
  Gauge,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  Trash2,
  Zap
} from "lucide-react";
import Link from "next/link";
import { PageHead, SummaryTile } from "@/components/app/page-head";
import { Sparkline } from "@/components/charts/sparkline";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProjectChip, ProjectDot, StatusPill } from "@/components/ui/pill";
import { MONITORS, PROJECTS, findProject, stats } from "@/lib/mock-data";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

const PRIORITY: Record<string, number> = {
  down: 0,
  degraded: 1,
  up: 2,
  paused: 3
};

export default function MonitorsPage() {
  const summary = stats();
  const sorted = [...MONITORS].sort(
    (a, b) => PRIORITY[a.status] - PRIORITY[b.status]
  );

  return (
    <>
      <PageHead
        eyebrow="Workspace"
        title="Monitors"
        sub={`${summary.total} endpoints across ${PROJECTS.length} projects · checked from 3 regions`}
        actions={
          <>
            <button
              type="button"
              className={buttonVariants({ variant: "outline" })}
            >
              <Download className="size-4" />
              Import
            </button>
            <Link href="/app/monitors" className={buttonVariants()}>
              <Plus className="size-4" />
              Add monitor
            </Link>
          </>
        }
      />

      <div className="mb-3.5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <SummaryTile
          icon={<Radio className="size-3" />}
          label="Total monitors"
          value={summary.total}
          foot={`${summary.paused} paused`}
        />
        <SummaryTile
          icon={<Gauge className="size-3" />}
          label="30-day uptime"
          value={summary.uptime.toFixed(2)}
          suffix="%"
          foot="Workspace average"
        />
        <SummaryTile
          icon={<Zap className="size-3" />}
          label="Avg response"
          value={summary.avgResponse}
          suffix="ms"
          foot="Median across monitors"
        />
        <SummaryTile
          icon={<Activity className="size-3" />}
          label="Checks today"
          value={(summary.checksToday / 1000).toFixed(1)}
          suffix="k"
          foot={`~${Math.round(summary.checksToday / 1440)} per minute`}
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1 sm:max-w-[260px]">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-dim" />
          <input
            type="search"
            placeholder="Search name or URL…"
            aria-label="Search monitors"
            className="h-[34px] w-full rounded-[8px] border border-line-2 bg-bg-soft pl-8 pr-3 text-xs text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
          />
        </div>
        <select
          aria-label="Filter by project"
          className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink focus:border-mint/60 focus:outline-none"
        >
          <option>All projects</option>
          {PROJECTS.map((project) => (
            <option key={project.id}>{project.name}</option>
          ))}
        </select>
        <div className="inline-flex gap-1 overflow-x-auto rounded-[8px] border border-line bg-panel-2 p-[3px]">
          {[
            ["All", summary.total, true],
            ["Up", summary.up, false],
            ["Degraded", summary.degraded, false],
            ["Down", summary.down, false],
            ["Paused", summary.paused, false]
          ].map(([label, count, active]) => (
            <button
              key={String(label)}
              type="button"
              className={cn(
                "whitespace-nowrap rounded-[5px] px-2.5 py-1 text-[11px] font-medium",
                active
                  ? "bg-panel-3 text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              )}
            >
              {label}
              <span className="ml-1 font-mono text-[9.5px] text-dim">
                {count}
              </span>
            </button>
          ))}
        </div>
        <span className="ml-auto hidden text-[10.5px] text-dim sm:block">
          {summary.total} of {summary.total} monitors
        </span>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto max-lg:hidden">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-[0.08em] text-dim">
                <th className="px-4 py-2.5 font-semibold">Monitor</th>
                <th className="px-4 py-2.5 font-semibold">Project</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">30-day uptime</th>
                <th className="px-4 py-2.5 text-right font-semibold">Uptime</th>
                <th className="px-4 py-2.5 text-right font-semibold">Avg</th>
                <th className="px-4 py-2.5 font-semibold">Interval</th>
                <th className="px-4 py-2.5 font-semibold">Last check</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((monitor) => {
                const project = findProject(monitor.projectId)!;
                return (
                  <tr
                    key={monitor.id}
                    className="border-b border-line/70 transition last:border-b-0 hover:bg-panel-2/55"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <ProjectDot color={project.color} />
                        <div className="min-w-0">
                          <Link
                            href="/app/monitors"
                            className="block truncate font-medium hover:text-mint"
                          >
                            {monitor.name}
                          </Link>
                          <span className="block max-w-[240px] truncate font-mono text-[10px] text-dim">
                            {monitor.url.replace(/^https?:\/\//, "")}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <ProjectChip name={project.name} color={project.color} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={monitor.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-[160px]">
                        <UptimeBars monitor={monitor} days={30} compact />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] text-muted">
                      {monitor.uptime.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] text-muted">
                      {fmt.ms(monitor.avg)}
                    </td>
                    <td className="px-4 py-3 font-mono text-[10.5px] text-dim">
                      {fmt.interval(monitor.interval)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-dim">
                        <Clock className="size-3" />
                        {monitor.status === "paused"
                          ? "Paused"
                          : fmt.clock(monitor.lastCheckMin)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={monitor.status === "paused" ? "Resume" : "Pause"}
                          className="grid size-7 place-items-center rounded-md text-muted hover:bg-panel-2 hover:text-ink"
                        >
                          {monitor.status === "paused" ? (
                            <Play className="size-3.5" />
                          ) : (
                            <Pause className="size-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete"
                          className="grid size-7 place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-down"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="lg:hidden">
          {sorted.map((monitor) => {
            const project = findProject(monitor.projectId)!;
            return (
              <Link
                key={monitor.id}
                href="/app/monitors"
                className="block border-t border-line px-3.5 py-3 first:border-t-0 hover:bg-panel-2/55"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <span className="flex items-center gap-2 text-[12.5px] font-medium">
                    <ProjectDot color={project.color} />
                    {monitor.name}
                  </span>
                  <StatusPill status={monitor.status} />
                </div>
                <div className="mt-0.5 truncate font-mono text-[10px] text-dim">
                  {monitor.url}
                </div>
                <div className="my-2">
                  <UptimeBars monitor={monitor} days={30} compact />
                </div>
                <div className="flex items-center gap-3 text-[9.5px] text-dim">
                  <ProjectChip name={project.name} color={project.color} />
                  <span>
                    <strong className="font-mono font-medium text-muted">
                      {monitor.uptime.toFixed(2)}%
                    </strong>{" "}
                    uptime
                  </span>
                  <span>
                    <strong className="font-mono font-medium text-muted">
                      {fmt.ms(monitor.avg)}
                    </strong>{" "}
                    avg
                  </span>
                  <ChevronRight className="ml-auto size-3.5" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line px-4 py-3 text-[11.5px] text-dim">
          <span>Showing {sorted.length} monitors · checks run every 30s–10m</span>
          <span className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5">
              <i className="size-1.5 rounded-full bg-up" /> 11 active
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-1.5 rounded-full bg-paused" /> 1 paused
            </span>
          </span>
        </div>
      </Card>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-panel px-4 py-3">
        <span className="flex items-center gap-2 text-[11.5px] text-muted">
          <Sparkline values={[3, 5, 4, 6, 5, 7, 6, 8]} height={22} className="w-20" />
          Monitor health is stable across the workspace.
        </span>
        <Link
          href="/app/incidents"
          className="text-[11px] font-medium text-mint hover:underline"
        >
          View incidents →
        </Link>
      </div>
    </>
  );
}
