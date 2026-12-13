"use client";

import {
  Bell,
  ChevronRight,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  X
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useSession } from "@/components/app/session-provider";
import { apiFetch } from "@/lib/api";
import type { ApiMonitor, ApiProject } from "@/lib/api-types";
import { cn } from "@/lib/utils";

const PAGE_CRUMBS: Record<string, [string, string]> = {
  "/app": ["Workspace", "Overview"],
  "/app/projects": ["Workspace", "Projects"],
  "/app/monitors": ["Workspace", "Monitors"],
  "/app/incidents": ["Workspace", "Incidents"],
  "/app/settings": ["Workspace", "Settings"]
};

interface PaletteItem {
  label: string;
  href: string;
  group: string;
  meta?: string;
}

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, notifications } = useSession();
  const { user, workspace, usage } = session;
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [monitors, setMonitors] = useState<ApiMonitor[]>([]);

  const crumbs = PAGE_CRUMBS[pathname] ?? ["Workspace", "Overview"];
  const statusHref = `/status/${workspace.slug}`;

  const items = useMemo<PaletteItem[]>(
    () => [
      { label: "Overview", href: "/app", group: "Pages" },
      { label: "Projects", href: "/app/projects", group: "Pages" },
      { label: "Monitors", href: "/app/monitors", group: "Pages" },
      { label: "Incidents", href: "/app/incidents", group: "Pages" },
      { label: "Settings", href: "/app/settings", group: "Pages" },
      { label: "Status page", href: statusHref, group: "Pages" },
      ...projects.map((project) => ({
        label: project.name,
        href: "/app/projects",
        group: "Projects",
        meta: project.environment
      })),
      ...monitors.map((monitor) => ({
        label: monitor.name,
        href: "/app/monitors",
        group: "Monitors",
        meta: monitor.url.replace(/^https?:\/\//, "")
      }))
    ],
    [projects, monitors, statusHref]
  );

  const filtered = query.trim()
    ? items.filter((item) =>
        `${item.label} ${item.group} ${item.meta ?? ""}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      )
    : items;

  useEffect(() => {
    if (!paletteOpen) return;
    Promise.all([
      apiFetch<ApiProject[]>("/projects"),
      apiFetch<ApiMonitor[]>("/monitors")
    ])
      .then(([projectData, monitorData]) => {
        setProjects(projectData);
        setMonitors(monitorData);
      })
      .catch(() => undefined);
  }, [paletteOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
        return;
      }
      if (!paletteOpen) return;
      if (event.key === "Escape") setPaletteOpen(false);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((value) => Math.min(filtered.length - 1, value + 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((value) => Math.max(0, value - 1));
      }
      if (event.key === "Enter" && filtered[active]) {
        event.preventDefault();
        setPaletteOpen(false);
        router.push(filtered[active].href);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen, filtered, active, router]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    document.body.style.overflow = paletteOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [paletteOpen]);

  const unread = notifications.filter((item) => item.unread).length;

  async function markAllRead() {
    await apiFetch("/notifications/read-all", { method: "POST" }).catch(
      () => undefined
    );
    router.refresh();
  }

  async function signOut() {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-40 flex h-[62px] items-center gap-3 border-b border-line bg-bg/78 px-4 backdrop-blur-xl backdrop-saturate-150 lg:px-7">
        <Link href="/app" className="lg:hidden" aria-label="StackPulse home">
          <span className="grid size-7 place-items-center rounded-[7px] bg-mint text-[13px] font-bold text-btn-ink">
            S
          </span>
        </Link>

        <div className="hidden min-w-0 items-center gap-1.5 text-[12.5px] text-dim lg:flex">
          <span>{workspace.name}</span>
          <ChevronRight className="size-3 opacity-55" />
          <span className="font-medium text-ink">{crumbs[1]}</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex h-8 items-center gap-2 rounded-[8px] border border-line bg-panel/65 px-2.5 text-xs text-dim transition hover:border-line-2 hover:text-muted max-sm:w-8 max-sm:justify-center max-sm:border-transparent max-sm:bg-transparent max-sm:p-0"
          >
            <Search className="size-3.5" />
            <span className="max-sm:hidden">Search</span>
            <kbd className="ml-8 rounded border border-line-2 bg-panel-3 px-1 py-px font-sans text-[10px] text-dim max-sm:hidden">
              ⌘K
            </kbd>
          </button>

          <Link
            href={statusHref}
            className={cn(
              "inline-flex h-[30px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[11.5px] font-medium",
              usage.openIncidents > 0
                ? "border-amber/25 bg-amber/8 text-amber"
                : "border-up/22 bg-up/8 text-up"
            )}
          >
            <i className="size-1.5 rounded-full bg-current shadow-[0_0_0_3px_color-mix(in_srgb,currentColor_14%,transparent)]" />
            <span className="max-lg:hidden">
              {usage.openIncidents > 0
                ? "Active incident"
                : "All systems operational"}
            </span>
            <span className="lg:hidden">Status</span>
          </Link>

          <ThemeToggle />

          <details className="group relative">
            <summary className="relative grid size-8 cursor-pointer list-none place-items-center rounded-[8px] text-muted hover:bg-panel-2 hover:text-ink [&::-webkit-details-marker]:hidden">
              <Bell className="size-[17px]" />
              {unread ? (
                <span className="absolute right-0 top-0 grid h-[15px] min-w-[15px] place-items-center rounded-full border-2 border-bg bg-down px-0.5 font-mono text-[9px] font-bold text-white">
                  {unread}
                </span>
              ) : null}
            </summary>
            <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(356px,calc(100vw-24px))] overflow-hidden rounded-xl border border-line-2 bg-panel shadow-float">
              <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
                <strong className="text-[12.5px]">Notifications</strong>
                {unread ? (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-medium text-mint"
                  >
                    Mark all read
                  </button>
                ) : (
                  <span className="text-[10.5px] text-dim">All caught up</span>
                )}
              </div>
              <div className="max-h-[340px] overflow-auto">
                {notifications.slice(0, 8).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cn(
                      "flex gap-2.5 border-t border-line px-3.5 py-2.5 hover:bg-panel-2",
                      item.unread && "bg-mint/[0.035]"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-[27px] shrink-0 place-items-center rounded-[8px]",
                        item.type === "down"
                          ? "bg-down/12 text-down"
                          : item.type === "recovered"
                            ? "bg-up/12 text-up"
                            : "bg-amber/12 text-amber"
                      )}
                    >
                      <Bell className="size-3.5" />
                    </span>
                    <span className="min-w-0">
                      <strong className="block text-xs font-medium">
                        {item.title}
                      </strong>
                      <span className="block text-[11px] text-muted">
                        {item.body}
                      </span>
                    </span>
                  </Link>
                ))}
                {!notifications.length ? (
                  <p className="px-4 py-8 text-center text-[11px] text-dim">
                    New alerts and recoveries will appear here.
                  </p>
                ) : null}
              </div>
              <Link
                href="/app/incidents"
                className="flex items-center justify-center gap-1.5 border-t border-line py-2.5 text-[11.5px] font-medium text-muted hover:text-mint"
              >
                View all incidents
                <span aria-hidden>→</span>
              </Link>
            </div>
          </details>

          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-full p-0.5 hover:bg-panel-2 [&::-webkit-details-marker]:hidden">
              <Avatar name={user.name} color={user.avatarColor ?? "blue"} />
            </summary>
            <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[240px] rounded-xl border border-line-2 bg-panel p-1.5 shadow-float">
              <div className="border-b border-line px-2.5 py-2">
                <strong className="block text-[12.5px]">{user.name}</strong>
                <span className="block text-[11px] text-dim">{user.email}</span>
              </div>
              {[
                { label: "Account settings", href: "/app/settings", icon: Settings },
                { label: "Billing & usage", href: "/app/settings?tab=billing", icon: Settings }
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-[12.5px] text-muted hover:bg-panel-2 hover:text-ink"
                >
                  <item.icon className="size-3.5 text-dim" />
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={signOut}
                className="mt-1 flex w-full items-center gap-2 rounded-[7px] border-t border-line px-2.5 py-2 text-left text-[12.5px] text-muted hover:bg-panel-2 hover:text-ink"
              >
                Sign out
              </button>
            </div>
          </details>

          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            className="grid size-8 place-items-center rounded-[8px] text-muted hover:bg-panel-2 lg:hidden"
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </header>

      {mobileOpen ? (
        <nav
          className="border-b border-line bg-bg px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {[
              ["Overview", "/app"],
              ["Projects", "/app/projects"],
              ["Monitors", "/app/monitors"],
              ["Incidents", "/app/incidents"],
              ["Settings", "/app/settings"],
              ["Status page", statusHref]
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-[7px] px-3 py-2 text-[12.5px] text-muted hover:bg-panel-2 hover:text-ink"
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}

      {paletteOpen ? (
        <div
          className="fixed inset-0 z-[150] flex items-start justify-center bg-[rgba(3,5,10,.55)] px-3 pt-[11vh] backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPaletteOpen(false);
          }}
        >
          <div className="w-full max-w-[600px] overflow-hidden rounded-[14px] border border-line-2 bg-panel shadow-float">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Search className="size-4 text-dim" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Jump to a page, project, or monitor…"
                className="flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-dim"
              />
              <kbd className="rounded border border-line bg-panel-2 px-1 py-0.5 text-[10px] text-dim">
                esc
              </kbd>
            </div>
            <div className="max-h-[392px] overflow-auto p-1.5">
              {filtered.length ? (
                filtered.map((item, index) => {
                  const currentGroup = filtered[index - 1]?.group;
                  return (
                    <div key={`${item.group}-${item.label}-${index}`}>
                      {currentGroup !== item.group ? (
                        <div className="px-2.5 pb-1 pt-2 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-dim">
                          {item.group}
                        </div>
                      ) : null}
                      <button
                        type="button"
                        onMouseEnter={() => setActive(index)}
                        onClick={() => {
                          setPaletteOpen(false);
                          router.push(item.href);
                        }}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-left text-[12.5px]",
                          index === active
                            ? "bg-[color-mix(in_srgb,var(--sp-mint)_9%,var(--sp-panel-2))] text-ink"
                            : "text-muted hover:bg-panel-2"
                        )}
                      >
                        <span className="grid size-6 place-items-center rounded-[6px] border border-line bg-panel-2">
                          <Search className="size-3 text-dim" />
                        </span>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.meta ? (
                          <span className="max-w-[210px] truncate font-mono text-[9.5px] text-dim">
                            {item.meta}
                          </span>
                        ) : null}
                        {index === active ? (
                          <span className="text-[11px] text-dim">↵</span>
                        ) : null}
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="px-4 py-8 text-center text-xs text-dim">
                  No results for “{query}”.
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 border-t border-line px-3.5 py-2 text-[10px] text-dim">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>esc close</span>
              <span className="ml-auto flex items-center gap-1 font-medium">
                <Plus className="size-3 text-mint" /> StackPulse
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
