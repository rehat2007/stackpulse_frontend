"use client";

import {
  ArrowUpRight,
  Copy,
  FolderKanban,
  Plus,
  Search,
  Settings,
  Trash2,
  TriangleAlert
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHead } from "@/components/app/page-head";
import { AvatarStack } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { EnvBadge, StatusPill } from "@/components/ui/pill";
import { useSession } from "@/components/app/session-provider";
import { adaptProject } from "@/lib/adapters";
import { apiFetch } from "@/lib/api";
import type { ApiProject } from "@/lib/api-types";
import type { Project } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const ACCENT: Record<string, string> = {
  mint: "var(--sp-mint)",
  blue: "var(--sp-blue)",
  violet: "var(--sp-violet)",
  amber: "var(--sp-amber)",
  slate: "var(--sp-paused)"
};

function health(project: Project) {
  const summary = project.stats;
  if (!summary) return { status: "paused" as const, label: "No data" };
  if (summary.down > 0)
    return { status: "down" as const, label: `${summary.down} down` };
  if (summary.degraded > 0)
    return { status: "degraded" as const, label: "Degraded" };
  if (!summary.monitors)
    return { status: "paused" as const, label: "No monitors" };
  return { status: "up" as const, label: "Operational" };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ProjectsPage() {
  const { session } = useSession();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [env, setEnv] = useState<"all" | "production" | "staging">("all");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    environment: "production" as "production" | "staging",
    color: "mint" as Project["color"]
  });

  async function load() {
    setLoading(true);
    try {
      const data = await apiFetch<ApiProject[]>("/projects");
      setProjects(data.map(adaptProject));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load projects");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(
    () =>
      projects.filter((project) => {
        if (env !== "all" && project.env !== env) return false;
        if (!query.trim()) return true;
        return `${project.name} ${project.slug} ${project.desc}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
      }),
    [projects, env, query]
  );

  const open = projects.reduce(
    (total, project) => total + (project.stats?.openIncidents ?? 0),
    0
  );

  async function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch<ApiProject>("/projects", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim() || slugify(form.name),
          description: form.description,
          environment: form.environment,
          color: form.color
        })
      });
      toast.success("Project created");
      setCreating(false);
      setForm({
        name: "",
        slug: "",
        description: "",
        environment: "production",
        color: "mint"
      });
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create project");
    }
  }

  async function deleteProject(project: Project) {
    if (!window.confirm(`Delete ${project.name} and all of its monitors?`)) return;
    try {
      await apiFetch(`/projects/${project.id}`, { method: "DELETE" });
      toast.success("Project deleted");
      setProjects((current) => current.filter((item) => item.id !== project.id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete project");
    }
  }

  return (
    <>
      <PageHead
        eyebrow="Workspace"
        title="Projects"
        sub={`${projects.length} projects · ${session.usage.monitors} monitors · ${open} open incident${open === 1 ? "" : "s"}`}
        actions={
          <Button onClick={() => setCreating((value) => !value)}>
            <Plus className="size-4" />
            New project
          </Button>
        }
      />

      {creating ? (
        <Card className="mb-4 p-4">
          <form onSubmit={createProject} className="grid gap-3 md:grid-cols-2">
            <Field label="Project name" htmlFor="project-name">
              <Input
                id="project-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                    slug: slugify(event.target.value)
                  }))
                }
                placeholder="Atlas API"
                required
              />
            </Field>
            <Field label="Slug" htmlFor="project-slug">
              <Input
                id="project-slug"
                value={form.slug}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                placeholder="atlas-api"
                required
              />
            </Field>
            <Field label="Description" htmlFor="project-desc">
              <Input
                id="project-desc"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="Core platform API and webhooks"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Environment" htmlFor="project-env">
                <select
                  id="project-env"
                  className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                  value={form.environment}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      environment: event.target.value as "production" | "staging"
                    }))
                  }
                >
                  <option value="production">Production</option>
                  <option value="staging">Staging</option>
                </select>
              </Field>
              <Field label="Color" htmlFor="project-color">
                <select
                  id="project-color"
                  className="h-[34px] rounded-[8px] border border-line-2 bg-bg-soft px-2.5 text-xs text-ink"
                  value={form.color}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      color: event.target.value as Project["color"]
                    }))
                  }
                >
                  {Object.keys(ACCENT).map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <Button type="submit">Create project</Button>
              <Button type="button" variant="ghost" onClick={() => setCreating(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1 sm:max-w-[280px]">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-dim" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects…"
            aria-label="Search projects"
            className="h-[34px] w-full rounded-[8px] border border-line-2 bg-bg-soft pl-8 pr-3 text-xs text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
          />
        </div>
        <div className="inline-flex gap-1 rounded-[8px] border border-line bg-panel-2 p-[3px]">
          {([
            ["all", "All", projects.length],
            ["production", "Production", projects.filter((p) => p.env === "production").length],
            ["staging", "Staging", projects.filter((p) => p.env === "staging").length]
          ] as const).map(([value, label, count]) => (
            <button
              key={value}
              type="button"
              onClick={() => setEnv(value)}
              className={cn(
                "rounded-[5px] px-2.5 py-1 text-[11px] font-medium",
                env === value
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

      {loading ? (
        <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-[208px] animate-pulse rounded-card border border-line bg-panel" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => {
            const summary = project.stats;
            const state = health(project);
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
                        href={`/app/projects/${project.id}`}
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
                      <Link
                        href={`/app/projects/${project.id}`}
                        className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-xs text-muted hover:bg-panel-2 hover:text-ink"
                      >
                        <ArrowUpRight className="size-3.5 text-dim" />
                        Open project
                      </Link>
                      <Link
                        href={`/app/projects/${project.id}#settings`}
                        className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-xs text-muted hover:bg-panel-2 hover:text-ink"
                      >
                        <Settings className="size-3.5 text-dim" />
                        Project settings
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(project.id);
                          toast.success("Project ID copied");
                        }}
                        className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-2 text-left text-xs text-muted hover:bg-panel-2 hover:text-ink"
                      >
                        <Copy className="size-3.5 text-dim" />
                        Copy project ID
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(project)}
                        className="flex w-full items-center gap-2 rounded-[7px] border-t border-line px-2.5 py-2 text-left text-xs text-down hover:bg-down/10"
                      >
                        <Trash2 className="size-3.5" />
                        Delete project
                      </button>
                    </div>
                  </details>
                </div>

                <p className="min-h-8 text-[11px] leading-snug text-dim">
                  {project.desc || "No description yet."}
                </p>

                <div className="flex gap-5">
                  {[
                    ["Monitors", summary?.monitors ?? 0],
                    [
                      "Uptime 30d",
                      summary?.monitors ? summary.uptime.toFixed(2) + "%" : "—"
                    ],
                    ["Avg response", summary?.monitors ? summary.avg + " ms" : "—"]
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

                <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
                  <AvatarStack names={[session.user.name]} />
                  <StatusPill status={state.status} label={state.label} />
                </div>
              </article>
            );
          })}

          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex min-h-[208px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line-2 p-5 text-center text-xs text-dim transition hover:border-mint/40 hover:bg-mint/2 hover:text-muted"
          >
            <span className="grid size-9 place-items-center rounded-full border border-line-2 text-muted">
              <Plus className="size-4" />
            </span>
            <strong className="text-[12.5px] font-medium text-muted">
              Create a project
            </strong>
            <span>Group monitors for an app or service</span>
          </button>
        </div>
      )}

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
