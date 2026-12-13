"use client";

import { ChevronDown, Clock } from "lucide-react";
import Link from "next/link";
import type { Incident } from "@/lib/mock-data";
import { fmt } from "@/lib/format";
import { SeverityTag, StatusPill } from "@/components/ui/pill";

export function IncidentCard({
  incident,
  onResolve
}: {
  incident: Incident;
  onResolve?: (incident: Incident) => void;
}) {
  const ongoing = incident.status === "ongoing";

  return (
    <article
      className={`overflow-hidden rounded-card border bg-panel ${
        ongoing ? "border-down/20" : "border-line"
      }`}
    >
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start gap-3.5 px-4 py-[15px] [&::-webkit-details-marker]:hidden">
          <SeverityTag severity={incident.severity} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-dim">
              <StatusPill status={incident.status} />
              <span>{incident.projectName ?? "Project"}</span>
              <span>/</span>
              <span>{incident.monitorName ?? "Monitor"}</span>
            </div>
            <h3 className="mt-1 text-sm font-semibold tracking-[-0.01em]">
              {incident.title}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-dim">
              <Clock className="size-3" />
              Started {fmt.ago(incident.startedAt)}
              {ongoing
                ? " · ongoing"
                : ` · resolved ${fmt.ago(incident.resolvedAt!)}`}
              {incident.durationMin
                ? ` · lasted ${fmt.duration(incident.durationMin)}`
                : ""}
            </div>
          </div>
          <span className="mt-1 hidden shrink-0 items-center gap-1 text-[11.5px] text-dim group-open:text-muted sm:flex">
            Timeline
            <ChevronDown className="size-3.5 transition group-open:rotate-180" />
          </span>
        </summary>

        <div className="px-4 pb-4 sm:pl-[92px]">
          <p className="mb-3 rounded-r-[7px] border-l-2 border-line-2 bg-panel-2/60 px-3 py-2.5 text-[11.5px] leading-relaxed text-muted">
            <strong className="mb-0.5 block text-[9.5px] uppercase tracking-[0.08em] text-dim">
              Root cause
            </strong>
            {incident.cause}
          </p>
          <ol className="relative ml-1 border-l border-line-2 pl-4">
            {incident.updates.map((update, index) => (
              <li key={`${update.at}-${index}`} className="relative pb-3.5 last:pb-0">
                <span
                  className={`absolute -left-[22px] top-1 size-[7px] rounded-full border-2 border-panel ${
                    index === 0
                      ? "bg-mint shadow-[0_0_0_1px_color-mix(in_srgb,var(--sp-mint)_40%,transparent),0_0_10px_color-mix(in_srgb,var(--sp-mint)_40%,transparent)]"
                      : "bg-dim shadow-[0_0_0_1px_var(--sp-line-2)]"
                  }`}
                />
                <p className="text-xs leading-relaxed text-muted">
                  {update.text}
                </p>
                <div className="mt-0.5 font-mono text-[10px] text-dim">
                  {fmt.ago(update.at)} · {update.author}
                </div>
              </li>
            ))}
          </ol>
          {ongoing ? (
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onResolve?.(incident)}
                className="inline-flex h-[30px] items-center rounded-[7px] bg-mint px-2.5 text-[11.5px] font-semibold text-btn-ink"
              >
                Mark resolved
              </button>
              <span className="text-[10.5px] text-dim">
                Updates the incident and re-runs a health check.
              </span>
            </div>
          ) : null}
          <Link
            href="/app/incidents"
            className="mt-3 inline-flex text-[11px] font-medium text-mint hover:underline"
          >
            Open in incident timeline →
          </Link>
        </div>
      </details>
    </article>
  );
}
