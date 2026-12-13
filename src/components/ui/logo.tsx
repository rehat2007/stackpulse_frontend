import { Activity } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  compact = false,
  className
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="StackPulse home"
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <span className="grid size-[30px] place-items-center rounded-[9px] bg-[linear-gradient(150deg,var(--sp-mint),color-mix(in_srgb,var(--sp-mint)_55%,var(--sp-blue)))] text-btn-ink shadow-[0_0_0_1px_color-mix(in_srgb,var(--sp-mint)_30%,transparent),0_6px_18px_-6px_color-mix(in_srgb,var(--sp-mint)_60%,transparent)]">
        <Activity className="size-[18px]" strokeWidth={2.4} />
      </span>
      {!compact ? (
        <span className="text-[15.5px] font-semibold tracking-[-0.02em]">
          StackPulse
        </span>
      ) : null}
    </Link>
  );
}
