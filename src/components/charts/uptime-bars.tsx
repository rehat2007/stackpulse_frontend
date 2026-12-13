import { uptimeDays, type Monitor } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const LABELS: Record<string, string> = {
  up: "Operational",
  degraded: "Degraded",
  down: "Outage",
  paused: "Paused"
};

export function UptimeBars({
  monitor,
  days = 30,
  className,
  compact = false
}: {
  monitor: Monitor;
  days?: number;
  className?: string;
  compact?: boolean;
}) {
  const data = monitor.days?.length ? monitor.days.slice(-days) : uptimeDays(monitor, days);

  return (
    <div
      className={cn(
        "flex items-stretch gap-0.5 overflow-hidden",
        compact ? "h-[18px]" : "h-[30px]",
        className
      )}
      role="img"
      aria-label={`${days} day uptime history for ${monitor.name}`}
    >
      {data.map((day) => {
        const label = `${day.date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric"
        })} · ${LABELS[day.status]} · ${
          day.status === "down" ? "0%" : day.uptime.toFixed(2) + "%"
        } uptime`;
        return (
          <span
            key={day.date.toISOString()}
            className={cn(
              "ubar",
              day.status === "degraded" && "ubar-degraded",
              day.status === "down" && "ubar-down",
              day.status === "paused" && "ubar-paused"
            )}
            title={label}
            tabIndex={-1}
          />
        );
      })}
    </div>
  );
}
