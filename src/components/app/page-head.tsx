import { Card } from "@/components/ui/card";

export function PageHead({
  eyebrow,
  title,
  sub,
  actions,
  back
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  actions?: React.ReactNode;
  back?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back}
        {eyebrow ? (
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-mint">
            {eyebrow}
          </div>
        ) : null}
        <h1 className="text-2xl font-semibold leading-tight tracking-[-0.035em]">
          {title}
        </h1>
        {sub ? <p className="mt-1 text-[13px] text-muted">{sub}</p> : null}
      </div>
      {actions ? (
        <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

export function SummaryTile({
  icon,
  label,
  value,
  suffix,
  foot,
  valueClassName
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  suffix?: string;
  foot?: React.ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-[10px] border border-line bg-panel px-3.5 py-3">
      <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.07em] text-dim">
        {icon}
        {label}
      </span>
      <strong
        className={`mt-1 flex items-baseline gap-1 text-[19px] font-semibold leading-tight tracking-[-0.035em] ${valueClassName ?? ""}`}
      >
        {value}
        {suffix ? (
          <small className="text-[10.5px] font-normal tracking-normal text-dim">
            {suffix}
          </small>
        ) : null}
      </strong>
      {foot ? <em className="mt-0.5 block text-[10px] not-italic text-dim">{foot}</em> : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex flex-col items-center justify-center gap-1 px-6 py-11 text-center">
        <span className="mb-2 grid size-[42px] place-items-center rounded-xl border border-line bg-panel-2 text-dim">
          {icon}
        </span>
        <h3 className="text-[13.5px] font-semibold">{title}</h3>
        <p className="max-w-[300px] text-[11.5px] leading-relaxed text-dim">
          {body}
        </p>
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
    </Card>
  );
}
