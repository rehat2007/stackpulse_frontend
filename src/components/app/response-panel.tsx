"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { ResponseChart } from "@/components/charts/response-chart";
import type { Range, SeriesPoint } from "@/lib/mock-data";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

const RANGES: Range[] = ["24h", "7d", "30d"];

export function ResponsePanel({
  series,
  avgResponse,
  p95,
  checksToday,
  activeMonitors
}: {
  series: Record<Range, SeriesPoint[]>;
  avgResponse: number;
  p95: number;
  checksToday: number;
  activeMonitors: number;
}) {
  const [range, setRange] = useState<Range>("24h");

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-[13.5px] font-semibold tracking-[-0.01em]">
            Response time
          </h2>
          <p className="mt-0.5 text-[11.5px] text-dim">
            Median across {activeMonitors} active monitor
            {activeMonitors === 1 ? "" : "s"} · {range}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="inline-flex gap-0.5 rounded-[7px] border border-line bg-bg-soft p-0.5"
            role="tablist"
            aria-label="Chart time range"
          >
            {RANGES.map((option) => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={range === option}
                onClick={() => setRange(option)}
                className={cn(
                  "rounded-[5px] px-2.5 py-1 text-[10.5px] font-medium",
                  range === option
                    ? "bg-panel-3 text-ink shadow-sm"
                    : "text-dim hover:text-muted"
                )}
              >
                {option}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="Export response time report"
            className="grid size-8 place-items-center rounded-[8px] text-muted hover:bg-panel-2 hover:text-ink"
          >
            <Download className="size-4" />
          </button>
        </div>
      </div>
      <div className="px-2 pb-1.5 pl-1.5 pt-2.5">
        <ResponseChart
          data={series[range] ?? []}
          height={246}
          threshold={1000}
          thresholdLabel="Alert · 1s"
          color="var(--sp-mint)"
          ariaLabel="Median response time for all active monitors"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line px-5 py-3 text-[11.5px] text-dim">
        <span>
          p50 {avgResponse} ms · p95 {fmt.ms(p95)} · {fmt.int(checksToday)} checks
          today
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="text-deg">— —</span> alert threshold
        </span>
      </div>
    </section>
  );
}
