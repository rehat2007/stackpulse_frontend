"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SeriesPoint } from "@/lib/mock-data";

interface ResponseChartProps {
  data: SeriesPoint[];
  height?: number;
  threshold?: number;
  thresholdLabel?: string;
  color?: string;
  compact?: boolean;
  ariaLabel?: string;
}

const PAD = { l: 46, r: 12, t: 16, b: 26 };
const COMPACT_PAD = { l: 2, r: 2, t: 8, b: 4 };

function niceStep(raw: number) {
  if (raw <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

function smoothPath(points: { x: number; y: number }[]) {
  if (!points.length) return "";
  let d = `M${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const mx = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C${mx} ${p0.y.toFixed(2)} ${mx} ${p1.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function ResponseChart({
  data,
  height = 220,
  threshold,
  thresholdLabel = "Alert threshold",
  color = "var(--sp-mint)",
  compact = false,
  ariaLabel = "Response time chart"
}: ResponseChartProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pad = compact ? COMPACT_PAD : PAD;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.floor(entries[0]?.contentRect.width || 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const chart = useMemo(() => {
    const values = data.map((point) => point.v);
    const maxValue = Math.max(...values, threshold ?? 0);
    const target = Math.max(100, maxValue * 1.12);
    const step = niceStep(target / 4);
    const tickCount = Math.max(2, Math.ceil(target / step));
    const top = step * tickCount;
    const innerW = Math.max(20, width - pad.l - pad.r);
    const innerH = Math.max(20, height - pad.t - pad.b);
    const xAt = (index: number) =>
      pad.l + (index / Math.max(1, data.length - 1)) * innerW;
    const yAt = (value: number) =>
      pad.t + (1 - Math.min(1, value / top)) * innerH;
    const points = data.map((point, index) => ({
      x: xAt(index),
      y: yAt(point.v),
      v: point.v,
      t: point.t
    }));
    const line = smoothPath(points);
    const area = line
      ? `${line} L${points[points.length - 1].x.toFixed(2)} ${(height - pad.b).toFixed(2)} L${points[0].x.toFixed(2)} ${(height - pad.b).toFixed(2)} Z`
      : "";
    const ticks = Array.from({ length: tickCount + 1 }, (_, index) => {
      const value = step * index;
      return { value, y: yAt(value) };
    });
    const xTickIndexes = compact
      ? []
      : [
          0,
          Math.round((data.length - 1) * 0.25),
          Math.round((data.length - 1) * 0.5),
          Math.round((data.length - 1) * 0.75),
          data.length - 1
        ];
    return { points, line, area, ticks, xTickIndexes, top };
  }, [data, height, pad, threshold, width, compact]);

  function handleMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!chart.points.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const innerW = Math.max(1, width - pad.l - pad.r);
    const index = Math.round(((x - pad.l) / innerW) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, index)));
  }

  const hovered = hover != null ? chart.points[hover] : null;
  const hoveredData = hover != null ? data[hover] : null;

  return (
    <div
      ref={hostRef}
      className="relative w-full"
      style={{ height }}
      onPointerLeave={() => setHover(null)}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onPointerMove={handleMove}
        className="block max-w-full cursor-crosshair touch-none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.26" />
            <stop offset="70%" stopColor={color} stopOpacity="0.05" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {!compact
          ? chart.ticks.map((tick) => (
              <g key={tick.value}>
                <line
                  x1={pad.l}
                  y1={tick.y}
                  x2={width - pad.r}
                  y2={tick.y}
                  stroke="var(--sp-line)"
                  strokeDasharray="3 5"
                  shapeRendering="crispEdges"
                />
                <text
                  x={pad.l - 9}
                  y={tick.y + 3.5}
                  textAnchor="end"
                  fill="var(--sp-dim)"
                  fontFamily="var(--font-jetbrains)"
                  fontSize="9.5"
                >
                  {tick.value === 0 ? "0" : fmt.ms(tick.value)}
                </text>
              </g>
            ))
          : null}

        {threshold && !compact ? (
          <g>
            <line
              x1={pad.l}
              y1={
                pad.t +
                (1 - Math.min(1, threshold / chart.top)) *
                  (height - pad.t - pad.b)
              }
              x2={width - pad.r}
              y2={
                pad.t +
                (1 - Math.min(1, threshold / chart.top)) *
                  (height - pad.t - pad.b)
              }
              stroke="var(--sp-deg)"
              strokeDasharray="4 5"
              opacity="0.55"
            />
            <text
              x={width - pad.r - 4}
              y={
                pad.t +
                (1 - Math.min(1, threshold / chart.top)) *
                  (height - pad.t - pad.b) -
                6
              }
              textAnchor="end"
              fill="var(--sp-deg)"
              fontSize="9"
              opacity="0.8"
            >
              {thresholdLabel}
            </text>
          </g>
        ) : null}

        {chart.area ? (
          <path d={chart.area} fill={`url(#${gradientId})`} />
        ) : null}
        {chart.line ? (
          <path
            d={chart.line}
            fill="none"
            stroke={color}
            strokeWidth={compact ? 1.6 : 2}
            strokeLinecap="round"
            pathLength={1}
            className="chart-line"
          />
        ) : null}

        {!compact
          ? chart.xTickIndexes.map((index, position) => {
              const point = chart.points[index];
              if (!point) return null;
              const anchor =
                position === 0
                  ? "start"
                  : position === chart.xTickIndexes.length - 1
                    ? "end"
                    : "middle";
              const x =
                position === 0
                  ? pad.l
                  : position === chart.xTickIndexes.length - 1
                    ? width - pad.r
                    : point.x;
              return (
                <text
                  key={index}
                  x={x}
                  y={height - 6}
                  textAnchor={anchor}
                  fill="var(--sp-dim)"
                  fontFamily="var(--font-jetbrains)"
                  fontSize="9.5"
                >
                  {new Date(point.t).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                  })}
                </text>
              );
            })
          : null}

        {hovered ? (
          <g>
            <line
              x1={hovered.x}
              y1={pad.t}
              x2={hovered.x}
              y2={height - pad.b}
              stroke="var(--sp-line-2)"
              strokeDasharray="3 4"
            />
            <circle
              cx={hovered.x}
              cy={hovered.y}
              r={4}
              fill={color}
              stroke="var(--sp-panel)"
              strokeWidth={2}
            />
          </g>
        ) : null}
      </svg>

      {hovered && hoveredData ? (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[120%] whitespace-nowrap rounded-[7px] border border-line-2 bg-panel-3/90 px-2.5 py-1.5 text-[10.5px] text-muted shadow-float backdrop-blur"
          style={{
            left: Math.min(Math.max(hovered.x, 70), width - 70),
            top: hovered.y
          }}
        >
          <strong className="block font-mono text-xs font-medium text-ink">
            {fmt.ms(hoveredData.v)}
          </strong>
          <span>
            {new Date(hoveredData.t).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false
            })}
          </span>
        </div>
      ) : null}

      <span className={cn("sr-only")}>
        {ariaLabel}. Values from {data.length} samples. Latest{" "}
        {fmt.ms(data[data.length - 1]?.v)}
      </span>
    </div>
  );
}
