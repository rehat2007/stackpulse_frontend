import * as React from "react";
import { cn } from "@/lib/utils";
import type { MonitorStatus, Severity } from "@/lib/mock-data";

const STATUS_META: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  up: {
    label: "Operational",
    className: "border-up/20 bg-up/10 text-up",
    dot: "bg-up"
  },
  degraded: {
    label: "Degraded",
    className: "border-deg/22 bg-deg/12 text-deg",
    dot: "bg-deg"
  },
  down: {
    label: "Down",
    className: "border-down/22 bg-down/12 text-down",
    dot: "bg-down"
  },
  paused: {
    label: "Paused",
    className: "border-paused/22 bg-paused/12 text-paused",
    dot: "bg-paused"
  },
  maintenance: {
    label: "Maintenance",
    className: "border-blue/22 bg-blue/12 text-blue",
    dot: "bg-blue"
  },
  ongoing: {
    label: "Ongoing",
    className: "border-down/22 bg-down/12 text-down",
    dot: "bg-down"
  },
  resolved: {
    label: "Resolved",
    className: "border-up/20 bg-up/10 text-up",
    dot: "bg-up"
  }
};

export function StatusPill({
  status,
  label,
  className
}: {
  status: MonitorStatus | "ongoing" | "resolved" | "maintenance";
  label?: string;
  className?: string;
}) {
  const meta = STATUS_META[status] ?? STATUS_META.paused;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[5px] border px-2 py-[3px] text-[10.5px] font-medium",
        meta.className,
        className
      )}
    >
      <i className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
      {label ?? meta.label}
    </span>
  );
}

export function SeverityTag({
  severity,
  className
}: {
  severity: Severity;
  className?: string;
}) {
  const styles =
    severity === "minor"
      ? "border-deg/20 bg-deg/10 text-deg"
      : "border-down/20 bg-down/10 text-down";
  return (
    <span
      className={cn(
        "inline-flex h-[21px] items-center gap-1.5 rounded-[5px] border px-2 text-[9.5px] font-semibold uppercase tracking-[0.04em]",
        styles,
        className
      )}
    >
      <i className="size-1 rounded-full bg-current" aria-hidden />
      {severity}
    </span>
  );
}

export function EnvBadge({
  env,
  className
}: {
  env: "production" | "staging";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em]",
        env === "production"
          ? "border-up/20 bg-up/8 text-up"
          : "border-amber/20 bg-amber/8 text-amber",
        className
      )}
    >
      {env}
    </span>
  );
}

const DOT_COLORS: Record<string, string> = {
  mint: "bg-mint",
  blue: "bg-blue",
  violet: "bg-violet",
  amber: "bg-amber",
  slate: "bg-paused",
  red: "bg-red"
};

export function ProjectDot({
  color,
  className
}: {
  color: string;
  className?: string;
}) {
  return (
    <i
      className={cn(
        "inline-block size-2 shrink-0 rounded-[3px]",
        DOT_COLORS[color] ?? "bg-mint",
        className
      )}
      aria-hidden
    />
  );
}

export function ProjectChip({
  name,
  color
}: {
  name: string;
  color: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11.5px] text-muted">
      <ProjectDot color={color} />
      {name}
    </span>
  );
}
