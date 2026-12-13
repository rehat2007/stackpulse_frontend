import { ArrowUpRight, Globe2 } from "lucide-react";
import Link from "next/link";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { MONITORS, STATUS_PAGE, stats } from "@/lib/mock-data";
import { StatusPill } from "@/components/ui/pill";

export function StatusPreview() {
  const summary = stats();
  const monitor = MONITORS[6];

  return (
    <div className="rounded-[10px] border border-line bg-bg-soft p-3">
      <div className="flex items-center gap-2 border-b border-line px-0.5 pb-2.5">
        <Globe2 className="size-3.5 text-up" />
        <strong className="text-[10.5px] font-medium">
          {STATUS_PAGE.name}
        </strong>
        <StatusPill
          status="degraded"
          label="1 incident"
          className="ml-auto px-1.5 py-0.5 text-[8.5px]"
        />
      </div>
      <div className="py-2.5">
        <UptimeBars monitor={monitor} days={40} compact />
      </div>
      <div className="flex items-center justify-between border-t border-line px-0.5 pt-2 text-[9.5px] text-dim">
        <span className="font-mono">cdn.atlas.dev</span>
        <span>{summary.uptime.toFixed(2)}% · 30d</span>
      </div>
      <Link
        href="/status/atlas-labs"
        className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-medium text-mint"
      >
        Open public page
        <ArrowUpRight className="size-3" />
      </Link>
    </div>
  );
}
