import {
  AlertTriangle,
  CheckCircle2,
  CircleX,
  TrendingUp
} from "lucide-react";
import Link from "next/link";
import { findProject, incidentsSorted } from "@/lib/mock-data";
import { fmt } from "@/lib/format";
import { StatusPill } from "@/components/ui/pill";
import { cn } from "@/lib/utils";

export function IncidentFeed() {
  const incidents = incidentsSorted().slice(0, 3);

  return (
    <div>
      {incidents.map((incident) => {
        const project = findProject(incident.projectId);
        const ongoing = incident.status === "ongoing";
        const Icon = ongoing
          ? incident.severity === "critical"
            ? CircleX
            : AlertTriangle
          : CheckCircle2;

        return (
          <Link
            key={incident.id}
            href="/app/incidents"
            className="flex items-start gap-2.5 border-t border-line px-5 py-3 first:border-t-0 hover:bg-panel-2/45"
          >
            <span
              className={cn(
                "grid size-[27px] shrink-0 place-items-center rounded-[7px] border",
                ongoing
                  ? "border-down/16 bg-down/10 text-down"
                  : "border-up/16 bg-up/10 text-up"
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-[11.5px] font-medium leading-snug">
                {incident.title}
              </strong>
              <span className="mt-0.5 block text-[10.5px] text-dim">
                {project?.name} · {ongoing ? "ongoing" : "resolved"} ·{" "}
                {ongoing
                  ? fmt.since(incident.startedAt)
                  : fmt.duration(incident.durationMin)}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <StatusPill status={incident.status} />
              <span className="font-mono text-[9.5px] text-dim">
                {fmt.ago(incident.startedAt)}
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function MiniAlert() {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10.5px] text-dim">
      <TrendingUp className="size-3 text-up" />
      Auto-detected by health checks
    </span>
  );
}
