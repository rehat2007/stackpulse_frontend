import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const SIZES = {
  xs: "size-[22px] text-[8.5px]",
  sm: "size-[26px] text-[9.5px]",
  md: "size-[29px] text-[10.5px]",
  lg: "size-[34px] text-[11px]"
};

const TONES: Record<string, string> = {
  mint: "border-mint/20 text-mint bg-[linear-gradient(140deg,color-mix(in_srgb,var(--sp-mint)_26%,var(--sp-panel-2)),color-mix(in_srgb,var(--sp-blue)_22%,var(--sp-panel-2)))]",
  blue: "border-blue/20 text-blue bg-[linear-gradient(140deg,color-mix(in_srgb,var(--sp-blue)_26%,var(--sp-panel-2)),color-mix(in_srgb,var(--sp-violet)_22%,var(--sp-panel-2)))]",
  violet:
    "border-violet/20 text-violet bg-[linear-gradient(140deg,color-mix(in_srgb,var(--sp-violet)_26%,var(--sp-panel-2)),color-mix(in_srgb,var(--sp-blue)_22%,var(--sp-panel-2)))]",
  amber:
    "border-amber/20 text-amber bg-[linear-gradient(140deg,color-mix(in_srgb,var(--sp-amber)_26%,var(--sp-panel-2)),color-mix(in_srgb,var(--sp-down)_18%,var(--sp-panel-2)))]"
};

export function Avatar({
  name,
  size = "md",
  color = "blue",
  className
}: {
  name: string;
  size?: keyof typeof SIZES;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full border font-semibold tracking-[0.01em]",
        TONES[color] ?? TONES.blue,
        SIZES[size],
        className
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names }: { names: string[] }) {
  return (
    <span className="flex items-center">
      {names.slice(0, 2).map((name, index) => (
        <Avatar
          key={name}
          name={name}
          size="xs"
          className={cn(index > 0 && "-ml-1.5 border-2 border-panel")}
        />
      ))}
      {names.length > 2 ? (
        <span className="-ml-1.5 grid size-[22px] place-items-center rounded-full border-2 border-panel bg-panel-2 text-[8px] text-dim">
          +{names.length - 2}
        </span>
      ) : null}
    </span>
  );
}
