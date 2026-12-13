import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control border border-transparent font-medium transition-[background,border-color,color,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-mint font-semibold text-btn-ink shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_4px_14px_-6px_color-mix(in_srgb,var(--sp-mint)_70%,transparent)] hover:bg-mint-strong",
        outline:
          "border-line-2 bg-panel/60 text-ink hover:border-dim hover:bg-panel-2",
        ghost: "text-muted hover:bg-panel-2 hover:text-ink",
        soft: "border-line bg-panel-2 text-ink hover:bg-panel-3",
        danger:
          "border-down/25 bg-down/12 text-down hover:bg-down/20"
      },
      size: {
        sm: "h-[30px] gap-1.5 rounded-[7px] px-2.5 text-[11.5px]",
        md: "h-9 px-[13px] text-[12.5px]",
        lg: "h-11 rounded-[10px] px-[18px] text-[13.5px]",
        icon: "h-8 w-8"
      }
    },
    defaultVariants: { variant: "primary", size: "md" }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
