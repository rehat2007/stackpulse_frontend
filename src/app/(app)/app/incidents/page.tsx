import {
  Activity,
  AlertTriangle,
  Bell,
  Clock,
  Download,
  MessageSquare,
  Plus,
  Radio,
  Send
} from "lucide-react";
import Link from "next/link";
import { IncidentCard } from "@/components/app/incident-card";
import { PageHead, SummaryTile } from "@/components/app/page-head";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import {
  INCIDENTS,
  findMonitor,
  incidentsSorted,
  openIncidents
} from "@/lib/mock-data";
import { relativeDayGroup } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function IncidentsPage() {
  const list = incidentsSorted();
  const ongoing = openIncidents();
  const resolved = INCIDENTS.filter((incident) => incident.status === "resolved");
  const mttr = resolved.length
    ? Math.round(
        resolved.reduce((sum, incident) => sum + (incident.durationMin ?? 0), 0) /
          resolved.length
      )
    : 0;
  const affected = new Set(INCIDENTS.map((incident) => incident.monitorId)).size;

  const grouped: { label: string; incidents: typeof list }[] = [];
  for (const incident of list) {
    const label = relativeDayGroup(incident.startedAt);
    const group = grouped.find((entry) => entry.label === label);
    if (group) group.incidents.push(incident);
    else grouped.push({ label, incidents: [incident] });
  }

  return (
    <>
      <PageHead
        eyebrow="Reliability"
        title="Incidents"
        sub={`${INCIDENTS.length} incidents recorded · ${ongoing.length} ongoing right now`}
        actions={
          <>
            <button
              type="button"
              className={buttonVariants({ variant: "outline" })}
            >
              <Download className="size-4" />
              Export
            </button>
            <Link href="/app/incidents" className={buttonVariants()}>
              <Plus className="size-4" />
              Report incident
            </Link>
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
                Date.now() - new Date(incident.resolvedAt!).getTime() <
                7 * 86_400_000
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
          foot={`Of ${12} total`}
        />
      </div>

      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              placeholder="Search incidents…"
              aria-label="Search incidents"
              className="h-[34px] min-w-[200px] flex-1 rounded-[8px] border border-line-2 bg-bg-soft px-3 text-xs text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
            />
            <div className="inline-flex gap-1 rounded-[8px] border border-line bg-panel-2 p-[3px]">
              {[
                ["All", INCIDENTS.length, true],
                ["Ongoing", ongoing.length, false],
                ["Resolved", resolved.length, false]
              ].map(([label, count, active]) => (
                <button
                  key={String(label)}
                  type="button"
                  className={cn(
                    "rounded-[5px] px-2.5 py-1 text-[11px] font-medium",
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
            <select
              aria-label="Time window"
              className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-[11.5px] text-ink"
            >
              <option>Last 30 days</option>
              <option>Last 7 days</option>
              <option>Last 90 days</option>
              <option>All time</option>
            </select>
            <span className="ml-auto hidden text-[10.5px] text-dim sm:block">
              {list.length} incidents shown
            </span>
          </div>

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
                    <IncidentCard key={incident.id} incident={incident} />
                  ))}
                </div>
              </div>
            ))}
          </div>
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
              {[
                ["Priya Shah", "PS", "Primary · until Fri 18:00 UTC"],
                ["Sam Okafor", "SO", "Backup · escalates after 5m"]
              ].map(([name, initials, label], index) => (
                <div
                  key={name}
                  className={cn(
                    "flex items-center gap-2.5 py-2.5",
                    index > 0 && "border-t border-line"
                  )}
                >
                  <span className="grid size-[34px] place-items-center rounded-full border border-blue/20 bg-blue/15 text-[11px] font-semibold text-blue">
                    {initials}
                  </span>
                  <div>
                    <strong className="block text-xs font-medium">{name}</strong>
                    <span className="block text-[10px] text-dim">{label}</span>
                  </div>
                </div>
              ))}
              <button
                type="button"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "mt-2.5 w-full"
                )}
              >
                <Bell className="size-3.5" />
                Page on-call
              </button>
            </div>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <h2 className="text-[13px] font-semibold">Alert channels</h2>
              <span className="text-[9.5px] text-dim">3 of 4 active</span>
            </CardHeader>
            <div className="p-4 pt-1">
              {[
                ["Email", "oncall@atlas.dev", "Active"],
                ["Slack", "#atlas-alerts", "Active"],
                ["Webhook", "hooks.atlas.dev/ops", "Active"],
                ["Discord", "Not connected", "Connect"]
              ].map(([name, target, state], index) => (
                <div
                  key={name}
                  className={cn(
                    "flex items-center gap-2.5 py-2.5",
                    index > 0 && "border-t border-line/65"
                  )}
                >
                  <span className="grid size-[26px] place-items-center rounded-[7px] bg-panel-3 text-muted">
                    <MessageSquare className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block text-[11px] font-medium">
                      {name}
                    </strong>
                    <span className="block truncate text-[9.5px] text-dim">
                      {target}
                    </span>
                  </span>
                  {state === "Active" ? (
                    <span className="rounded-[5px] bg-up/10 px-1.5 py-0.5 text-[9px] text-up">
                      On
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="rounded-[6px] border border-line bg-panel-2 px-1.5 py-0.5 text-[10px] text-ink"
                    >
                      Connect
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <h2 className="text-[13px] font-semibold">Response targets</h2>
            </CardHeader>
            <div className="px-4 pb-3">
              {[
                ["Acknowledge", "< 5 min"],
                ["Resolve (P1)", "< 1 hour"],
                ["Resolve (P2)", "< 24 hours"],
                ["Post-incident review", "48 hours"]
              ].map(([label, value], index) => (
                <div
                  key={label}
                  className={cn(
                    "flex items-center justify-between gap-3 py-2.5 text-[11.5px]",
                    index > 0 && "border-t border-line/65"
                  )}
                >
                  <span className="text-dim">{label}</span>
                  <strong className="font-mono text-[11px] font-medium text-muted">
                    {value}
                  </strong>
                </div>
              ))}
            </div>
          </Card>

          <Link
            href="/status/atlas-labs"
            className="flex items-center gap-2 rounded-[10px] border border-line bg-panel px-4 py-3 text-[11.5px] text-muted hover:border-line-2"
          >
            <Send className="size-3.5 text-mint" />
            Subscribers see public updates
            <span className="ml-auto text-dim">→</span>
          </Link>
        </aside>
      </div>
    </>
  );
}
