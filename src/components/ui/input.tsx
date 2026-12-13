import * as React from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-[38px] w-full rounded-[8px] border border-line-2 bg-bg-soft px-3 text-[12.5px] text-ink placeholder:text-dim transition-[border-color,box-shadow,background] duration-150 hover:border-dim/70 focus:border-mint/60 focus:bg-panel focus:outline-none focus:ring-[3px] focus:ring-mint/12";

export const selectClass =
  "h-[38px] w-full appearance-none rounded-[8px] border border-line-2 bg-bg-soft bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b96ab' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-[right_10px_center] bg-no-repeat px-3 pr-8 text-[12.5px] text-ink focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(inputClass, "h-auto min-h-[74px] resize-y py-2", className)}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(selectClass, className)} {...props} />;
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className
}: {
  label: React.ReactNode;
  hint?: React.ReactNode;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center justify-between gap-2 text-[11.5px] font-medium text-muted"
      >
        {label}
      </label>
      {children}
      {hint ? <span className="text-[10.5px] leading-relaxed text-dim">{hint}</span> : null}
    </div>
  );
}

export function Switch({
  label,
  description,
  defaultChecked,
  name,
  checked,
  onChange,
  disabled
}: {
  label: string;
  description?: string;
  defaultChecked?: boolean;
  name?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-5 border-b border-line/60 py-3 last:border-b-0">
      <span>
        <span className="block text-[12.5px] font-medium">{label}</span>
        {description ? (
          <span className="mt-0.5 block max-w-[440px] text-[11px] text-dim">
            {description}
          </span>
        ) : null}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          defaultChecked={checked === undefined ? defaultChecked : undefined}
          onChange={
            onChange ? (event) => onChange(event.target.checked) : undefined
          }
          disabled={disabled}
          className="peer absolute size-0 opacity-0"
        />
        <span className="block h-[18px] w-8 rounded-full border border-line-2 bg-panel-3 transition peer-checked:border-mint/45 peer-checked:bg-mint/25 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-mint peer-checked:[&>span]:translate-x-3.5 peer-checked:[&>span]:bg-mint">
          <span className="mt-[2px] ml-[2px] block size-3 rounded-full bg-dim transition" />
        </span>
      </span>
    </label>
  );
}
