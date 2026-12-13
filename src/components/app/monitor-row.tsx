import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { StatusPill } from "@/components/ui/pill";
import { findProject, type Monitor } from "@/lib/mock-data";
import { fmt } from "@/lib/format";

export function MonitorRow({ monitor }: { monitor: Monitor }) {
  const project = findProject(monitor.projectId)!;

  return (
    <div className="flex items-center gap-3 border-t border-line px-5 py-[13px] transition first:border-t-0 hover:bg-panel-2/55">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[12.5px] font-medium">
          <span
            className={`size-1.5 rounded-[2px] ${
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
          <Link
            href="/app/monitors"
            className="truncate hover:text-mint"
          >
            {monitor.name}
          </Link>
        </div>
        <div className="mt-0.5 max-w-[330px] truncate font-mono text-[10.5px] text-dim">
          {monitor.url}
        </div>
      </div>
      <div className="hidden w-[210px] shrink-0 md:block">
        <UptimeBars monitor={monitor} days={45} compact />
      </div>
      <div className="hidden w-[60px] shrink-0 text-right font-mono text-[11px] text-muted lg:block">
        {monitor.uptime.toFixed(2)}%
      </div>
      <div className="hidden w-[58px] shrink-0 text-right font-mono text-[11px] text-muted lg:block">
        {fmt.ms(monitor.avg)}
      </div>
      <div className="w-[96px] shrink-0">
        <StatusPill status={monitor.status} />
      </div>
      <Link
        href="/app/monitors"
        aria-label={`Open ${monitor.name}`}
        className="text-dim hover:text-ink"
      >
        <ChevronRight className="size-3.5" />
      </Link>
    </div>
  );
}
