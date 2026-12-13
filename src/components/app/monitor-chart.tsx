"use client";

import { useState } from "react";
import { ResponseChart } from "@/components/charts/response-chart";
import { apiFetch } from "@/lib/api";
import type { ApiSeriesPoint } from "@/lib/api-types";
import { adaptSeries } from "@/lib/adapters";
import type { Range, SeriesPoint } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const RANGES: Range[] = ["24h", "7d", "30d"];

export function MonitorChart({
  monitorId,
  status,
  initialData
}: {
  monitorId: string;
  status: "up" | "degraded" | "down" | "paused";
  initialData: SeriesPoint[];
}) {
  const [range, setRange] = useState<Range>("24h");
  const [data, setData] = useState<Record<Range, SeriesPoint[]>>({
    "24h": initialData,
    "7d": [],
    "30d": []
  });
  const [loading, setLoading] = useState(false);

  const color =
    status === "degraded"
      ? "var(--sp-deg)"
      : status === "down"
        ? "var(--sp-down)"
        : "var(--sp-mint)";

  async function selectRange(next: Range) {
    setRange(next);
    if (data[next].length) return;

    setLoading(true);
    try {
      const points = await apiFetch<ApiSeriesPoint[]>(
        `/monitors/${monitorId}/series?range=${next}`
      );
      setData((current) => ({ ...current, [next]: adaptSeries(points) }));
    } catch {
      // Keep the empty state; the chart handles no data.
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-[13.5px] font-semibold tracking-[-0.01em]">
            Response time
          </h2>
          <p className="mt-0.5 text-[11.5px] text-dim">
            p50 {Math.round(data[range][0]?.v ?? 0)} ms first sample · {range}
            {loading ? " · loading…" : ""}
          </p>
        </div>
        <div className="inline-flex gap-0.5 rounded-[7px] border border-line bg-bg-soft p-0.5">
          {RANGES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => void selectRange(option)}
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
      </div>
      <div className="px-2 pb-1.5 pl-1.5 pt-2.5">
        {data[range].length ? (
          <ResponseChart
            data={data[range]}
            height={238}
            threshold={1000}
            thresholdLabel="Alert · 1s"
            color={color}
            ariaLabel="Response time history for this monitor"
          />
        ) : (
          <div className="grid h-[238px] place-items-center text-xs text-dim">
            {loading ? "Loading response history…" : "No checks recorded for this range yet."}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line px-5 py-3 text-[11.5px] text-dim">
        <span>Alert after 3 checks above 1,000 ms</span>
        <span className="font-mono">p95 from 30-day rollups</span>
      </div>
    </section>
  );
}
