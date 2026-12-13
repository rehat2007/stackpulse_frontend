import {
  ArrowUpRight,
  Copy,
  FolderKanban,
  Plus,
  Settings,
  Trash2,
  TriangleAlert
} from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/page-head";
import { Sparkline } from "@/components/charts/sparkline";
import { AvatarStack } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { EnvBadge, ProjectDot, StatusPill } from "@/components/ui/pill";
import {
  PROJECTS,
  openIncidents,
  projectStats,
  sparklineValues
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const ACCENT: Record<string, string> = {
  mint: "var(--sp-mint)",
  blue: "var(--sp-blue)",
  violet: "var(--sp-violet)",
  amber: "var(--sp-amber)",
  slate: "var(--sp-paused)"
};

const MEMBERS: Record<string, string[]> = {
  proj_atlas: ["Alex Rivera", "Priya Shah", "Sam Okafor"],
  proj_web: ["Alex Rivera", "Priya Shah"],
  proj_pay: ["Alex Rivera", "Priya Shah"],
  proj_docs: ["Alex Rivera"],
  proj_sandbox: ["Alex Rivera", "Sam Okafor"]
};

function health(projectId: string) {
  const summary = projectStats(projectId);
  if (summary.down > 0) return { status: "down" as const, label: `${summary.down} down` };
  if (summary.degraded > 0) return { status: "degraded" as const, label: "Degraded" };
  if (!summary.monitors) return { status: "paused" as const, label: "No monitors" };
  return { status: "up" as const, label: "Operational" };
}

export default function ProjectsPage() {
  const open = openIncidents().length;

  return (
    <>
      <PageHead
        eyebrow="Workspace"
        title="Projects"
        sub={`${PROJECTS.length} projects · 12 monitors · 3 probe regions`}
        actions={
          <Link href="/app/monitors" className={buttonVariants()}>
            <Plus className="size-4" />
            New project
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1 sm:max-w-[280px]">
          <FolderKanban className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-dim" />
          <input
            type="search"
            placeholder="Search projects…"
            aria-label="Search projects"
            className="h-[34px] w-full rounded-[8px] border border-line-2 bg-bg-soft pl-8 pr-3 text-xs text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
          />
        </div>
        <div className="inline-flex gap-1 rounded-[8px] border border-line bg-panel-2 p-[3px]">
          {[
            ["All", PROJECTS.length, true],
            ["Production", 4, false],
            ["Staging", 1, false]
          ].map(([label, count, active]) => (
            <button
              key={String(label)}
              type="button"
              className={cn(
                "rounded-[5px] px-2.5 py-1 text-[11px] font-medium",
                active
                  ? "bg-panel-3 text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              )}
            >
              {label}
              <span className="ml-1 font-mono text-[9.5px] text-dim">
                {count}
              </span>
            </button>
          ))}
        </div>
        <span className="ml-auto text-[10.5px] text-dim">
          {open} open incident{open === 1 ? "" : "s"} across the workspace
        </span>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {PROJECTS.map((project) => {
          const summary = projectStats(project.id);
          const state = health(project.id);
          const members = MEMBERS[project.id] ?? ["Alex Rivera"];

          return (
            <article
              key={project.id}
              className="card card-hover relative flex flex-col gap-3.5 overflow-hidden p-4 pb-3.5"
            >
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-0.5 opacity-80"
                style={{ background: ACCENT[project.color] }}
              />
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="grid size-[30px] shrink-0 place-items-center rounded-[8px] border"
                    style={{
                      color: ACCENT[project.color],
                      borderColor: `color-mix(in srgb, ${ACCENT[project.color]} 18%, var(--sp-line))`,
                      background: `color-mix(in srgb, ${ACCENT[project.color]} 10%, var(--sp-panel-2))`
                    }}
                  >
                    <FolderKanban className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <Link
                      href="/app/projects"
                      className="block truncate text-[13.5px] font-semibold tracking-[-0.01em] hover:text-mint"
                    >
                      {project.name}
                    </Link>
                    <div className="mt-1 flex items-center gap-2">
                      <EnvBadge env={project.env} />
                      <span className="truncate font-mono text-[10px] text-dim">
                        /{project.slug}
                      </span>
                    </div>
                  </div>
                </div>
                <details className="relative">
                  <summary className="grid size-[26px] cursor-pointer list-none place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-muted [&::-webkit-details-marker]:hidden">
                    ⋯
                  </summary>
                  <div className="absolute right-0 top-[calc(100%+6px)] z-20 w-[200px] rounded-xl border border-line-2 bg-panel p-1.5 shadow-float">
                    {[
                      { label: "Open project", icon: ArrowUpRight },
                      { label: "Project settings", icon: Settings },
                      { label: "Copy project ID", icon: Copy }
                    ].map((item) => (
                      <Link
                        key={item.label}
                        href="/app/projects"
                        className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-xs text-muted hover:bg-panel-2 hover:text-ink"
                      >
                        <item.icon className="size-3.5 text-dim" />
                        {item.label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-[7px] border-t border-line px-2.5 py-2 text-left text-xs text-down hover:bg-down/10"
                    >
                      <Trash2 className="size-3.5" />
                      Delete project
                    </button>
                  </div>
                </details>
              </div>

              <p className="min-h-8 text-[11px] leading-snug text-dim">
                {project.desc}
              </p>

              <div className="flex gap-5">
                {[
                  ["Monitors", summary.monitors],
                  [
                    "Uptime 30d",
                    summary.monitors ? summary.uptime.toFixed(2) + "%" : "—"
                  ],
                  [
                    "Avg response",
                    summary.monitors ? summary.avg + " ms" : "—"
                  ]
                ].map(([label, value]) => (
                  <div key={String(label)}>
                    <span className="block text-[9.5px] uppercase tracking-[0.06em] text-dim">
                      {label}
                    </span>
                    <strong className="mt-0.5 block font-mono text-[13px] font-medium">
                      {value}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="absolute bottom-9 right-0 w-[110px] opacity-50">
                <Sparkline
                  values={sparklineValues(project.id)}
                  color={ACCENT[project.color]}
                  height={34}
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
                <AvatarStack names={members} />
                <StatusPill status={state.status} label={state.label} />
              </div>
            </article>
          );
        })}

        <Link
          href="/app/monitors"
          className="flex min-h-[208px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line-2 p-5 text-center text-xs text-dim transition hover:border-mint/40 hover:bg-mint/2 hover:text-muted"
        >
          <span className="grid size-9 place-items-center rounded-full border border-line-2 text-muted">
            <Plus className="size-4" />
          </span>
          <strong className="text-[12.5px] font-medium text-muted">
            Create a project
          </strong>
          <span>Group monitors for an app or service</span>
        </Link>
      </div>

      {open > 0 ? (
        <div className="mt-3.5 flex items-center gap-2 rounded-[10px] border border-amber/20 bg-amber/6 px-4 py-2.5 text-[11.5px] text-muted">
          <TriangleAlert className="size-3.5 text-amber" />
          {open} active incident is affecting a project.{" "}
          <Link href="/app/incidents" className="font-medium text-amber">
            Review incidents
          </Link>
        </div>
      ) : null}
    </>
  );
}
