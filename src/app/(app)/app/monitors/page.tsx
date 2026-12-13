"use client";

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
  RefreshCw,
  Search,
  Trash2,
  Zap
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { PageHead, SummaryTile } from "@/components/app/page-head";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { ProjectChip, ProjectDot, StatusPill } from "@/components/ui/pill";
import { adaptMonitor, adaptProject, adaptStats } from "@/lib/adapters";
import { apiFetch } from "@/lib/api";
import type { ApiMonitor, ApiProject, ApiStats } from "@/lib/api-types";
import { useSession } from "@/components/app/session-provider";
import type { Monitor, Project } from "@/lib/mock-data";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

const PRIORITY: Record<string, number> = {
  down: 0,
  degraded: 1,
  up: 2,
  paused: 3
};

const FILTERS = ["all", "up", "degraded", "down", "paused"] as const;

export default function MonitorsPage() {
  const { session } = useSession();
  const searchParams = useSearchParams();
  const initialProject = searchParams.get("project") ?? "all";
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof adaptStats>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<(typeof FILTERS)[number]>("all");
  const [projectFilter, setProjectFilter] = useState(initialProject);
  const [creating, setCreating] = useState(searchParams.get("new") === "1");
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState({
    projectId: "",
    name: "",
    url: "https://",
    intervalSec: "60",
    method: "GET" as "GET" | "HEAD" | "POST"
  });

  async function load() {
    setLoading(true);
    try {
      const [monitorData, projectData, statsData] = await Promise.all([
        apiFetch<ApiMonitor[]>("/monitors"),
        apiFetch<ApiProject[]>("/projects"),
        apiFetch<ApiStats>("/stats")
      ]);
      const adaptedProjects = projectData.map(adaptProject);
      setProjects(adaptedProjects);
      setMonitors(monitorData.map((monitor) => adaptMonitor(monitor, adaptedProjects)));
      setSummary(adaptStats(statsData));
      setForm((current) => ({
        ...current,
        projectId:
          current.projectId ||
          (initialProject !== "all" ? initialProject : adaptedProjects[0]?.id) ||
          ""
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load monitors");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () =>
      [...monitors]
        .filter((monitor) => status === "all" || monitor.status === status)
        .filter((monitor) => projectFilter === "all" || monitor.projectId === projectFilter)
        .filter((monitor) =>
          query.trim()
            ? `${monitor.name} ${monitor.url}`
                .toLowerCase()
                .includes(query.trim().toLowerCase())
            : true
        )
        .sort((a, b) => PRIORITY[a.status] - PRIORITY[b.status]),
    [monitors, status, projectFilter, query]
  );

  const counts = useMemo(
    () => ({
      all: monitors.length,
      up: monitors.filter((monitor) => monitor.status === "up").length,
      degraded: monitors.filter((monitor) => monitor.status === "degraded").length,
      down: monitors.filter((monitor) => monitor.status === "down").length,
      paused: monitors.filter((monitor) => monitor.status === "paused").length
    }),
    [monitors]
  );

  async function createMonitor(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch<ApiMonitor>("/monitors", {
        method: "POST",
        body: JSON.stringify({
          projectId: form.projectId,
          name: form.name.trim(),
          url: form.url.trim(),
          intervalSec: Number(form.intervalSec),
          method: form.method
        })
      });
      toast.success("Monitor created — the first check is queued");
      setCreating(false);
      setForm((current) => ({
        ...current,
        name: "",
        url: "https://"
      }));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create monitor");
    }
  }

  async function togglePause(monitor: Monitor) {
    setBusy(monitor.id);
    try {
      await apiFetch(`/monitors/${monitor.id}/${monitor.status === "paused" ? "resume" : "pause"}`, {
        method: "POST"
      });
      toast.success(monitor.status === "paused" ? "Monitor resumed" : "Monitor paused");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update monitor");
    } finally {
      setBusy(null);
    }
  }

  async function runCheck(monitor: Monitor) {
    setBusy(monitor.id);
    try {
      await apiFetch(`/monitors/${monitor.id}/check`, { method: "POST" });
      toast.success("Check finished");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Check failed");
    } finally {
      setBusy(null);
    }
  }

  async function deleteMonitor(monitor: Monitor) {
    if (!window.confirm(`Delete ${monitor.name}? Checks and incidents will be removed.`)) return;
    setBusy(monitor.id);
    try {
      await apiFetch(`/monitors/${monitor.id}`, { method: "DELETE" });
      toast.success("Monitor deleted");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete monitor");
    } finally {
      setBusy(null);
    }
  }

  function projectFor(monitor: Monitor) {
    return (
      projects.find((project) => project.id === monitor.projectId) ?? {
        id: monitor.projectId,
        name: monitor.projectName ?? "Project",
        slug: "",
        env: "production" as const,
        color: monitor.projectColor ?? "mint",
        desc: ""
      }
    );
  }

  return (
    <>
      <PageHead
        eyebrow="Workspace"
        title="Monitors"
        sub={`${counts.all} endpoints across ${projects.length} projects · checked from multiple regions`}
        actions={
          <>
            <button
              type="button"
              onClick={() => setCreating((value) => !value)}
              className={buttonVariants({ variant: "outline" })}
            >
              <Plus className="size-4" />
              Add monitor
            </button>
            <Link href="/app/incidents" className={buttonVariants()}>
              <Download className="size-4" />
              Incidents
            </Link>
          </>
        }
      />

      <div className="mb-3.5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <SummaryTile
          icon={<Radio className="size-3" />}
          label="Total monitors"
          value={summary?.total ?? counts.all}
          foot={`${counts.paused} paused`}
        />
        <SummaryTile
          icon={<Gauge className="size-3" />}
          label="30-day uptime"
          value={(summary?.uptime ?? 100).toFixed(2)}
          suffix="%"
          foot="Workspace average"
        />
        <SummaryTile
          icon={<Zap className="size-3" />}
          label="Avg response"
          value={summary?.avgResponse ?? 0}
          suffix="ms"
          foot="Median across monitors"
        />
        <SummaryTile
          icon={<Activity className="size-3" />}
          label="Checks today"
          value={fmt.int(summary?.checksToday ?? 0)}
          foot="Since 00:00 UTC"
        />
      </div>

      {creating ? (
        <Card className="mb-4 p-4">
          <form onSubmit={createMonitor} className="grid gap-3 md:grid-cols-2">
            <Field label="Monitor name" htmlFor="monitor-name">
              <Input
                id="monitor-name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Production API"
                required
              />
            </Field>
            <Field label="URL" htmlFor="monitor-url">
              <Input
                id="monitor-url"
                type="url"
                value={form.url}
                onChange={(event) => setForm((current) => ({ ...current, url: event.target.value }))}
                placeholder="https://api.example.com/health"
                required
              />
            </Field>
            <Field label="Project" htmlFor="monitor-project">
              <select
                id="monitor-project"
                className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                value={form.projectId}
                onChange={(event) => setForm((current) => ({ ...current, projectId: event.target.value }))}
                required
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Method" htmlFor="monitor-method">
                <select
                  id="monitor-method"
                  className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                  value={form.method}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      method: event.target.value as "GET" | "HEAD" | "POST"
                    }))
                  }
                >
                  <option>GET</option>
                  <option>HEAD</option>
                  <option>POST</option>
                </select>
              </Field>
              <Field label="Interval" htmlFor="monitor-interval">
                <select
                  id="monitor-interval"
                  className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                  value={form.intervalSec}
                  onChange={(event) => setForm((current) => ({ ...current, intervalSec: event.target.value }))}
                >
                  {[30, 60, 300, 600].map((seconds) => (
                    <option key={seconds} value={seconds}>
                      {seconds < 60 ? `${seconds}s` : `${seconds / 60} min`}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <Button type="submit" disabled={!projects.length}>
                Create monitor
              </Button>
              <Button type="button" variant="ghost" onClick={() => setCreating(false)}>
                Cancel
              </Button>
              <span className="ml-auto text-[10.5px] text-dim">
                Plan limit: {session.workspace.limits?.monitors ?? 10} monitors
              </span>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1 sm:max-w-[260px]">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-dim" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or URL…"
            aria-label="Search monitors"
            className="h-[34px] w-full rounded-[8px] border border-line-2 bg-bg-soft pl-8 pr-3 text-xs text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
          />
        </div>
        <select
          aria-label="Filter by project"
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink focus:border-mint/60 focus:outline-none"
        >
          <option value="all">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <div className="inline-flex gap-1 overflow-x-auto rounded-[8px] border border-line bg-panel-2 p-[3px]">
          {FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              className={cn(
                "whitespace-nowrap rounded-[5px] px-2.5 py-1 text-[11px] font-medium capitalize",
                status === value
                  ? "bg-panel-3 text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              )}
            >
              {value}
              <span className="ml-1 font-mono text-[9.5px] text-dim">
                {counts[value]}
              </span>
            </button>
          ))}
        </div>
        <span className="ml-auto hidden text-[10.5px] text-dim sm:block">
          {filtered.length} of {counts.all} monitors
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
                <th className="px-4 py-2.5 font-semibold">Uptime history</th>
                <th className="px-4 py-2.5 text-right font-semibold">Uptime</th>
                <th className="px-4 py-2.5 text-right font-semibold">Avg</th>
                <th className="px-4 py-2.5 font-semibold">Interval</th>
                <th className="px-4 py-2.5 font-semibold">Last check</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((monitor) => {
                const project = projectFor(monitor);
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
                            href={`/app/monitors/${monitor.id}`}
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
                          : monitor.lastCheckAt
                            ? fmt.ago(monitor.lastCheckAt)
                            : "Pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => runCheck(monitor)}
                          disabled={busy === monitor.id || monitor.status === "paused"}
                          aria-label="Run check"
                          className="grid size-7 place-items-center rounded-md text-muted hover:bg-panel-2 hover:text-ink disabled:opacity-40"
                        >
                          <RefreshCw className={`size-3.5 ${busy === monitor.id ? "animate-spin" : ""}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePause(monitor)}
                          disabled={busy === monitor.id}
                          aria-label={monitor.status === "paused" ? "Resume" : "Pause"}
                          className="grid size-7 place-items-center rounded-md text-muted hover:bg-panel-2 hover:text-ink disabled:opacity-40"
                        >
                          {monitor.status === "paused" ? (
                            <Play className="size-3.5" />
                          ) : (
                            <Pause className="size-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMonitor(monitor)}
                          disabled={busy === monitor.id}
                          aria-label="Delete"
                          className="grid size-7 place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-down disabled:opacity-40"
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
          {filtered.map((monitor) => {
            const project = projectFor(monitor);
            return (
              <div
                key={monitor.id}
                className="border-t border-line px-3.5 py-3 first:border-t-0"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <Link
                    href={`/app/monitors/${monitor.id}`}
                    className="flex items-center gap-2 text-[12.5px] font-medium hover:text-mint"
                  >
                    <ProjectDot color={project.color} />
                    {monitor.name}
                  </Link>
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
              </div>
            );
          })}
        </div>

        {!loading && !filtered.length ? (
          <div className="px-6 py-14 text-center text-[12px] text-dim">
            No monitors match these filters.
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line px-4 py-3 text-[11.5px] text-dim">
          <span>
            Showing {filtered.length} monitors · checks run every 30s–10m
          </span>
          <span className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5">
              <i className="size-1.5 rounded-full bg-up" /> {counts.up} up
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-1.5 rounded-full bg-down" /> {counts.down} down
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-1.5 rounded-full bg-paused" /> {counts.paused} paused
            </span>
          </span>
        </div>
      </Card>
    </>
  );
}
