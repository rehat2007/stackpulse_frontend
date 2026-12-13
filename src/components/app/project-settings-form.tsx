"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { ApiProject } from "@/lib/api-types";

const COLORS = ["mint", "blue", "violet", "amber", "slate"] as const;

export function ProjectSettingsForm({ project }: { project: ApiProject }) {
  const router = useRouter();
  const id = project._id ?? project.id ?? "";
  const [form, setForm] = useState({
    name: project.name,
    slug: project.slug,
    description: project.description ?? "",
    environment: project.environment,
    color: project.color
  });
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await apiFetch(`/projects/${id}`, {
        method: "PATCH",
        body: JSON.stringify(form)
      });
      toast.success("Project settings saved");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save project");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (
      !window.confirm(
        `Delete ${project.name}? Its monitors, checks and incidents will be removed.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await apiFetch(`/projects/${id}`, { method: "DELETE" });
      toast.success("Project deleted");
      router.push("/app/projects");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete project");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="card p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">Project details</h2>
        <p className="mt-0.5 text-[11.5px] text-dim">
          Used across dashboards, reports and the public status page.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Project name" htmlFor="project-detail-name">
          <Input
            id="project-detail-name"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
            required
          />
        </Field>
        <Field label="Slug" htmlFor="project-detail-slug">
          <Input
            id="project-detail-slug"
            value={form.slug}
            onChange={(event) =>
              setForm((current) => ({ ...current, slug: event.target.value }))
            }
            required
          />
        </Field>
        <Field label="Description" htmlFor="project-detail-desc" className="md:col-span-2">
          <Input
            id="project-detail-desc"
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                description: event.target.value
              }))
            }
          />
        </Field>
        <Field label="Environment" htmlFor="project-detail-env">
          <select
            id="project-detail-env"
            className="h-[38px] rounded-[8px] border border-line-2 bg-bg-soft px-3 text-xs text-ink"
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
        <Field label="Accent color" htmlFor="project-detail-color">
          <select
            id="project-detail-color"
            className="h-[38px] rounded-[8px] border border-line-2 bg-bg-soft px-3 text-xs capitalize text-ink"
            value={form.color}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                color: event.target.value as ApiProject["color"]
              }))
            }
          >
            {COLORS.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={busy}>
          Save changes
        </Button>
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          className="ml-auto inline-flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] text-down hover:bg-down/10"
        >
          <Trash2 className="size-3.5" />
          Delete project
        </button>
      </div>
    </form>
  );
}
