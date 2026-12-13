import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const SIZES = {
  xs: "size-[22px] text-[8.5px]",
  sm: "size-[26px] text-[9.5px]",
  md: "size-[29px] text-[10.5px]",
  lg: "size-[34px] text-[11px]"
};

export function Avatar({
  name,
  size = "md",
  className
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full border border-blue/20 font-semibold tracking-[0.01em] text-blue",
        "bg-[linear-gradient(140deg,color-mix(in_srgb,var(--sp-blue)_26%,var(--sp-panel-2)),color-mix(in_srgb,var(--sp-violet)_22%,var(--sp-panel-2)))]",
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
