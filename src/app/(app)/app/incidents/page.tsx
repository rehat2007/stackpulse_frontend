"use client";

import {
  Activity,
  AlertTriangle,
  Clock,
  Download,
  Plus,
  Radio,
  Send
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { IncidentCard } from "@/components/app/incident-card";
import { PageHead, SummaryTile } from "@/components/app/page-head";
import { useSession } from "@/components/app/session-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { adaptIncident, adaptMonitor, adaptProject } from "@/lib/adapters";
import { apiFetch } from "@/lib/api";
import type {
  ApiIncident,
  ApiMonitor,
  ApiProject
} from "@/lib/api-types";
import type { Incident, Monitor } from "@/lib/mock-data";
import { relativeDayGroup } from "@/lib/format";
import { cn } from "@/lib/utils";

const WINDOWS = [
  ["30", "Last 30 days"],
  ["7", "Last 7 days"],
  ["90", "Last 90 days"],
  ["all", "All time"]
] as const;

export default function IncidentsPage() {
  const { session } = useSession();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<"all" | "ongoing" | "resolved">("all");
  const [query, setQuery] = useState("");
  const [windowValue, setWindowValue] = useState<string>("30");
  const [reporting, setReporting] = useState(false);
  const [form, setForm] = useState({
    monitorId: "",
    title: "",
    severity: "major" as "critical" | "major" | "minor",
    visibility: "public" as "public" | "internal",
    message: ""
  });

  async function load() {
    setLoading(true);
    try {
      const [incidentData, monitorData, projectData] = await Promise.all([
        apiFetch<ApiIncident[]>("/incidents"),
        apiFetch<ApiMonitor[]>("/monitors"),
        apiFetch<ApiProject[]>("/projects")
      ]);
      const projects = projectData.map(adaptProject);
      const adaptedMonitors = monitorData.map((monitor) =>
        adaptMonitor(monitor, projects)
      );
      setIncidents(incidentData.map(adaptIncident));
      setMonitors(adaptedMonitors);
      setForm((current) => ({
        ...current,
        monitorId: current.monitorId || adaptedMonitors[0]?.id || ""
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load incidents");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const cutoff =
      windowValue === "all"
        ? null
        : Date.now() - Number(windowValue) * 86_400_000;
    return incidents
      .filter((incident) => status === "all" || incident.status === status)
      .filter((incident) => (cutoff ? new Date(incident.startedAt).getTime() >= cutoff : true))
      .filter((incident) =>
        query.trim()
          ? `${incident.title} ${incident.cause} ${incident.projectName ?? ""} ${incident.monitorName ?? ""}`
              .toLowerCase()
              .includes(query.trim().toLowerCase())
          : true
      )
      .sort(
        (a, b) =>
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      );
  }, [incidents, status, query, windowValue]);

  const ongoing = incidents.filter((incident) => incident.status === "ongoing");
  const resolved = incidents.filter((incident) => incident.status === "resolved");
  const mttr = resolved.length
    ? Math.round(
        resolved.reduce((sum, incident) => sum + (incident.durationMin ?? 0), 0) /
          resolved.length
      )
    : 0;
  const affected = new Set(incidents.map((incident) => incident.monitorId)).size;

  const grouped: { label: string; incidents: Incident[] }[] = [];
  for (const incident of filtered) {
    const label = relativeDayGroup(incident.startedAt);
    const group = grouped.find((entry) => entry.label === label);
    if (group) group.incidents.push(incident);
    else grouped.push({ label, incidents: [incident] });
  }

  async function resolveIncident(incident: Incident) {
    try {
      await apiFetch(`/incidents/${incident.id}/resolve`, { method: "POST" });
      toast.success("Incident resolved");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not resolve incident");
    }
  }

  async function reportIncident(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch<ApiIncident>("/incidents", {
        method: "POST",
        body: JSON.stringify(form)
      });
      toast.success("Incident reported");
      setReporting(false);
      setForm((current) => ({ ...current, title: "", message: "" }));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not report incident");
    }
  }

  return (
    <>
      <PageHead
        eyebrow="Reliability"
        title="Incidents"
        sub={`${incidents.length} incidents recorded · ${ongoing.length} ongoing right now`}
        actions={
          <>
            <button type="button" className={buttonVariants({ variant: "outline" })}>
              <Download className="size-4" />
              Export
            </button>
            <Button onClick={() => setReporting((value) => !value)}>
              <Plus className="size-4" />
              Report incident
            </Button>
          </>
        }
      />

      <div className="mb-3.5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <SummaryTile
          icon={<AlertTriangle className="size-3" />}
          label="Ongoing"
          value={ongoing.length}
          valueClassName={ongoing.length ? "text-down" : undefined}
          foot={ongoing.length ? "Incident response active" : "All clear"}
        />
        <SummaryTile
          icon={<Activity className="size-3" />}
          label="Resolved · 7d"
          value={
            resolved.filter(
              (incident) =>
                incident.resolvedAt &&
                Date.now() - new Date(incident.resolvedAt).getTime() < 7 * 86_400_000
            ).length
          }
          foot="Last 7 days"
        />
        <SummaryTile
          icon={<Clock className="size-3" />}
          label="Mean time to resolve"
          value={mttr}
          suffix="min"
          foot="Across all incidents"
        />
        <SummaryTile
          icon={<Radio className="size-3" />}
          label="Affected monitors"
          value={affected}
          foot={`Of ${session.usage.monitors} total`}
        />
      </div>

      {reporting ? (
        <Card className="mb-4 p-4">
          <form onSubmit={reportIncident} className="grid gap-3 md:grid-cols-2">
            <Field label="Monitor" htmlFor="incident-monitor">
              <select
                id="incident-monitor"
                className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                value={form.monitorId}
                onChange={(event) => setForm((current) => ({ ...current, monitorId: event.target.value }))}
                required
              >
                {monitors.map((monitor) => (
                  <option key={monitor.id} value={monitor.id}>
                    {monitor.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Title" htmlFor="incident-title">
              <Input
                id="incident-title"
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="Elevated API latency"
                required
              />
            </Field>
            <Field label="Severity" htmlFor="incident-severity">
              <select
                id="incident-severity"
                className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                value={form.severity}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    severity: event.target.value as typeof form.severity
                  }))
                }
              >
                <option value="critical">Critical</option>
                <option value="major">Major</option>
                <option value="minor">Minor</option>
              </select>
            </Field>
            <Field label="Visibility" htmlFor="incident-visibility">
              <select
                id="incident-visibility"
                className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                value={form.visibility}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    visibility: event.target.value as typeof form.visibility
                  }))
                }
              >
                <option value="public">Public status page</option>
                <option value="internal">Internal only</option>
              </select>
            </Field>
            <div className="md:col-span-2">
              <Field label="First update" htmlFor="incident-message">
                <textarea
                  id="incident-message"
                  value={form.message}
                  onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                  placeholder="We are investigating elevated error rates on the API."
                  className="min-h-[74px] w-full rounded-[8px] border border-line-2 bg-bg-soft px-3 py-2 text-xs text-ink outline-none focus:border-mint/60"
                  required
                />
              </Field>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <Button type="submit" disabled={!monitors.length}>
                Report incident
              </Button>
              <Button type="button" variant="ghost" onClick={() => setReporting(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search incidents…"
              aria-label="Search incidents"
              className="h-[34px] min-w-[200px] flex-1 rounded-[8px] border border-line-2 bg-bg-soft px-3 text-xs text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
            />
            <div className="inline-flex gap-1 rounded-[8px] border border-line bg-panel-2 p-[3px]">
              {(["all", "ongoing", "resolved"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatus(value)}
                  className={cn(
                    "rounded-[5px] px-2.5 py-1 text-[11px] font-medium capitalize",
                    status === value
                      ? "bg-panel-3 text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  )}
                >
                  {value}
                  <span className="ml-1 font-mono text-[9.5px] text-dim">
                    {value === "all"
                      ? incidents.length
                      : value === "ongoing"
                        ? ongoing.length
                        : resolved.length}
                  </span>
                </button>
              ))}
            </div>
            <select
              aria-label="Time window"
              value={windowValue}
              onChange={(event) => setWindowValue(event.target.value)}
              className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-[11.5px] text-ink"
            >
              {WINDOWS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <span className="ml-auto hidden text-[10.5px] text-dim sm:block">
              {filtered.length} incidents shown
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col gap-2.5">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-card border border-line bg-panel" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {grouped.map((group) => (
                <div key={group.label}>
                  <div className="mb-2 mt-4 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-dim first:mt-0">
                    {group.label}
                    <span className="font-mono text-[9.5px] normal-case tracking-normal">
                      {group.incidents.length} incident
                      {group.incidents.length === 1 ? "" : "s"}
                    </span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {group.incidents.map((incident) => (
                      <IncidentCard
                        key={incident.id}
                        incident={incident}
                        onResolve={resolveIncident}
                      />
                    ))}
                  </div>
                </div>
              ))}
              {!grouped.length ? (
                <div className="rounded-card border border-line bg-panel px-6 py-14 text-center text-[12px] text-dim">
                  No incidents match these filters.
                </div>
              ) : null}
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-3.5">
          <Card>
            <CardHeader className="py-3.5">
              <h2 className="text-[13px] font-semibold">On call now</h2>
              <span className="rounded-[5px] bg-up/10 px-2 py-0.5 text-[10.5px] text-up">
                Available
              </span>
            </CardHeader>
            <div className="p-4 pt-1.5">
              <div className="flex items-center gap-2.5">
                <Avatar name={session.user.name} color={session.user.avatarColor ?? "blue"} />
                <div>
                  <strong className="block text-[12px] font-medium">
                    {session.user.name}
                  </strong>
                  <span className="block text-[10px] text-dim">
                    Primary · {session.role}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[10.5px] leading-relaxed text-dim">
                Alerts are sent to the workspace owner. Configure recipients and
                integrations in Settings.
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <h2 className="text-[13px] font-semibold">Incident workflow</h2>
            </CardHeader>
            <div className="px-4 pb-4 text-[10.5px] leading-relaxed text-dim">
              <p>
                Checks fail → incident opens automatically → the status page
                updates → recovery closes the incident.
              </p>
              <Link
                href="/app/settings?tab=notifications"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-mint"
              >
                Configure alerts <Send className="size-3" />
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
