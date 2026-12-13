import { cn } from "@/lib/utils";

interface SparklineProps {
  values: number[];
  color?: string;
  height?: number;
  className?: string;
}

export function Sparkline({
  values,
  color = "var(--sp-mint)",
  height = 34,
  className
}: SparklineProps) {
  const width = 128;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;
  const points = values.map((value, index) => ({
    x: (index / Math.max(1, values.length - 1)) * width,
    y: pad + (1 - (value - min) / span) * (height - pad * 2)
  }));

  let line = `M${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const current = points[i];
    const mid = ((previous.x + current.x) / 2).toFixed(2);
    line += ` C${mid} ${previous.y.toFixed(2)} ${mid} ${current.y.toFixed(2)} ${current.x.toFixed(2)} ${current.y.toFixed(2)}`;
  }
  const last = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("block w-full", className)}
      style={{ height }}
    >
      <path
        d={`${line} L${width} ${height} L0 ${height} Z`}
        fill={color}
        opacity="0.12"
      />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={last.x} cy={last.y} r="2.1" fill={color} />
    </svg>
  );
}
