import { Sparkline } from "@/components/charts/sparkline";
import { cn } from "@/lib/utils";

export function StatCard({
  icon,
  label,
  value,
  suffix,
  delta,
  foot,
  spark,
  sparkColor = "var(--sp-mint)"
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  suffix?: string;
  delta?: { value: string; icon?: React.ReactNode; tone?: "up" | "down" | "warn" };
  foot?: React.ReactNode;
  spark?: number[];
  sparkColor?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-card border border-line bg-panel px-[18px] pb-3.5 pt-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(200px_100px_at_100%_0%,color-mix(in_srgb,var(--sp-mint)_4%,transparent),transparent_70%)]"
      />
      <div className="relative flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
          <span className="text-dim">{icon}</span>
          {label}
        </span>
        <span className="grid size-[26px] place-items-center rounded-[7px] border border-line bg-panel-2 text-muted">
          {icon}
        </span>
      </div>
      <div className="relative mt-2 flex items-baseline gap-1 text-[27px] font-semibold leading-tight tracking-[-0.045em]">
        {value}
        {suffix ? (
          <small className="text-sm font-medium tracking-normal text-dim">
            {suffix}
          </small>
        ) : null}
      </div>
      <div className="relative mt-1 flex min-h-[18px] items-center gap-1.5 text-[11px] text-dim">
        {delta ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[10.5px] font-medium",
              delta.tone === "down"
                ? "text-down"
                : delta.tone === "warn"
                  ? "text-deg"
                  : "text-up"
            )}
          >
            {delta.icon}
            {delta.value}
          </span>
        ) : null}
        {foot}
      </div>
      {spark ? (
        <div className="absolute right-4 top-[47px] w-[88px] opacity-80 max-sm:hidden">
          <Sparkline values={spark} color={sparkColor} height={28} />
        </div>
      ) : null}
    </div>
  );
}
