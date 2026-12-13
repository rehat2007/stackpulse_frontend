"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  ChevronsUpDown,
  FolderKanban,
  Globe2,
  LayoutGrid,
  MoreHorizontal,
  Radio,
  Settings,
  Users
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/ui/logo";
import { useSession } from "@/components/app/session-provider";
import { cn } from "@/lib/utils";

const NAV = [
  { section: "Monitor" },
  { label: "Overview", href: "/app", icon: LayoutGrid, exact: true },
  { label: "Projects", href: "/app/projects", icon: FolderKanban },
  { label: "Monitors", href: "/app/monitors", icon: Radio },
  { label: "Incidents", href: "/app/incidents", icon: AlertTriangle },
  { section: "Share" },
  { label: "Status page", href: "/status/atlas-labs", icon: Globe2, external: true },
  { section: "Workspace" },
  { label: "Team", href: "/app/settings?tab=team", icon: Users },
  { label: "Settings", href: "/app/settings", icon: Settings }
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { session } = useSession();
  const { user, workspace, usage } = session;
  const limits = workspace.limits ?? { monitors: 10 };
  const usagePct = Math.min(
    100,
    Math.round((usage.monitors / Math.max(1, limits.monitors)) * 100)
  );

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[252px] flex-col gap-1 border-r border-line bg-[linear-gradient(180deg,color-mix(in_srgb,var(--sp-panel)_70%,var(--sp-bg-soft))_0%,var(--sp-bg-soft)_100%)] px-3.5 pb-3 pt-4 lg:flex">
      <div className="px-2 pb-4">
        <Logo href="/app" />
      </div>

      <button
        type="button"
        className="flex w-full items-center gap-2.5 rounded-[9px] border border-line bg-panel/70 px-2 py-1.5 text-left transition hover:border-line-2 hover:bg-panel-2"
      >
        <span className="grid size-[26px] place-items-center rounded-[7px] border border-blue/25 bg-blue/15 text-[10.5px] font-bold text-blue">
          {workspace.name.slice(0, 2).toUpperCase()}
        </span>
        <span className="min-w-0">
          <strong className="block truncate text-[12.5px] font-medium">
            {workspace.name}
          </strong>
          <span className="block truncate text-[10.5px] text-dim">
            {workspace.plan.charAt(0).toUpperCase() + workspace.plan.slice(1)} plan ·{" "}
            {usage.monitors} monitors
          </span>
        </span>
        <ChevronsUpDown className="ml-auto size-3.5 text-dim" />
      </button>

      <nav className="mt-3.5 flex flex-col gap-0.5" aria-label="Primary">
        {NAV.map((item, index) => {
          if ("section" in item) {
            return (
              <div
                key={`section-${index}`}
                className="px-2.5 pb-1.5 pt-3.5 text-[10px] font-semibold uppercase tracking-[0.11em] text-dim first:pt-0.5"
              >
                {item.section}
              </div>
            );
          }
          const Icon = item.icon;
          const active = "exact" in item && item.exact
            ? pathname === item.href
            : item.href.includes("?")
              ? false
              : pathname.startsWith(item.href.split("?")[0]) &&
                item.href !== "/app";
          const badge =
            item.label === "Incidents" ? usage.openIncidents : undefined;

          return (
            <Link
              key={item.href}
              href={item.label === "Status page" ? `/status/${workspace.slug}` : item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-[13.2px] font-medium transition",
                active
                  ? "bg-[color-mix(in_srgb,var(--sp-mint)_9%,var(--sp-panel-2))] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--sp-mint)_13%,transparent)]"
                  : "text-muted hover:bg-panel-2/80 hover:text-ink"
              )}
            >
              <Icon
                className={cn(
                  "size-[17px] opacity-85",
                  active && "text-mint opacity-100"
                )}
              />
              <span>{item.label}</span>
              {badge ? (
                <span className="ml-auto grid h-[18px] min-w-[19px] place-items-center rounded-[5px] bg-down/14 px-1.5 font-mono text-[10.5px] font-semibold text-down">
                  {badge}
                </span>
              ) : null}
              {"external" in item && item.external ? (
                <ArrowUpRight className="ml-auto size-3.5 text-dim" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2 pt-4">
        <div className="rounded-[11px] border border-line bg-panel/75 p-3">
          <div className="flex items-baseline justify-between text-[11.5px] text-muted">
            <span>Monitors</span>
            <strong className="font-mono text-xs font-medium text-ink">
              {usage.monitors} / {limits.monitors}
            </strong>
          </div>
          <div className="my-2 h-1 overflow-hidden rounded-full bg-panel-3">
            <span
              className="block h-full rounded-full bg-[linear-gradient(90deg,var(--sp-mint),color-mix(in_srgb,var(--sp-mint)_50%,var(--sp-blue)))]"
              style={{ width: `${usagePct}%` }}
            />
          </div>
          <div className="text-[10.5px] text-dim">
            {usagePct}% of {workspace.plan} plan limit
          </div>
          <Link
            href="/app/settings?tab=billing"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-mint"
          >
            Manage plan
            <span aria-hidden>→</span>
          </Link>
        </div>

        <Link
          href="/app/settings"
          className="flex w-full items-center gap-2.5 rounded-[9px] border border-transparent px-2 py-1.5 text-left transition hover:border-line hover:bg-panel-2"
        >
          <Avatar
            name={user.name}
            color={user.avatarColor ?? "blue"}
            size="sm"
          />
          <span className="min-w-0 leading-tight">
            <strong className="block truncate text-[12.5px] font-medium">
              {user.name}
            </strong>
            <span className="block truncate text-[10.5px] capitalize text-dim">
              {session.role}
            </span>
          </span>
          <MoreHorizontal className="ml-auto size-4 text-dim" />
        </Link>
      </div>
    </aside>
  );
}
