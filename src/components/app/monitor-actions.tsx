"use client";

import { Pause, Pencil, Play, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { ApiMonitor } from "@/lib/api-types";

export function MonitorActions({ monitor }: { monitor: ApiMonitor }) {
  const router = useRouter();
  const id = monitor._id ?? monitor.id ?? "";
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: monitor.name,
    url: monitor.url,
    method: monitor.method,
    intervalSec: String(monitor.intervalSec)
  });

  async function runCheck() {
    setBusy("check");
    try {
      await apiFetch(`/monitors/${id}/check`, { method: "POST" });
      toast.success("Check completed");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Check failed");
    } finally {
      setBusy(null);
    }
  }

  async function togglePause() {
    setBusy("pause");
    try {
      await apiFetch(`/monitors/${id}/${monitor.isPaused ? "resume" : "pause"}`, {
        method: "POST"
      });
      toast.success(monitor.isPaused ? "Monitor resumed" : "Monitor paused");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update monitor");
    } finally {
      setBusy(null);
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("save");
    try {
      await apiFetch(`/monitors/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name.trim(),
          url: form.url.trim(),
          method: form.method,
          intervalSec: Number(form.intervalSec)
        })
      });
      toast.success("Monitor updated");
      setEditing(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update monitor");
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${monitor.name}? Its checks and incidents will be removed.`)) {
      return;
    }
    setBusy("delete");
    try {
      await apiFetch(`/monitors/${id}`, { method: "DELETE" });
      toast.success("Monitor deleted");
      router.push("/app/monitors");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete monitor");
      setBusy(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={runCheck}
          disabled={busy !== null}
        >
          <RefreshCw className={`size-4 ${busy === "check" ? "animate-spin" : ""}`} />
          Run check
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={togglePause}
          disabled={busy !== null}
        >
          {monitor.isPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
          {monitor.isPaused ? "Resume" : "Pause"}
        </Button>
        <Button type="button" onClick={() => setEditing((value) => !value)}>
          <Pencil className="size-4" />
          Edit monitor
        </Button>
      </div>

      {editing ? (
        <form
          onSubmit={save}
          className="card mt-3 grid gap-3 p-4 md:grid-cols-2"
        >
          <Field label="Friendly name" htmlFor="monitor-edit-name">
            <Input
              id="monitor-edit-name"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              required
            />
          </Field>
          <Field label="URL" htmlFor="monitor-edit-url">
            <Input
              id="monitor-edit-url"
              type="url"
              value={form.url}
              onChange={(event) =>
                setForm((current) => ({ ...current, url: event.target.value }))
              }
              required
            />
          </Field>
          <Field label="Method" htmlFor="monitor-edit-method">
            <select
              id="monitor-edit-method"
              className="h-[38px] rounded-[8px] border border-line-2 bg-bg-soft px-3 text-xs text-ink"
              value={form.method}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  method: event.target.value as "GET" | "HEAD" | "POST"
                }))
              }
            >
              <option value="GET">GET</option>
              <option value="HEAD">HEAD</option>
              <option value="POST">POST</option>
            </select>
          </Field>
          <Field label="Interval" htmlFor="monitor-edit-interval">
            <select
              id="monitor-edit-interval"
              className="h-[38px] rounded-[8px] border border-line-2 bg-bg-soft px-3 text-xs text-ink"
              value={form.intervalSec}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  intervalSec: event.target.value
                }))
              }
            >
              <option value="30">30 seconds</option>
              <option value="60">1 minute</option>
              <option value="300">5 minutes</option>
              <option value="600">10 minutes</option>
            </select>
          </Field>
          <div className="flex items-center gap-2 md:col-span-2">
            <Button type="submit" disabled={busy !== null}>
              Save monitor
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditing(false)}
            >
              Cancel
            </Button>
            <button
              type="button"
              onClick={remove}
              disabled={busy !== null}
              className="ml-auto inline-flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] text-down hover:bg-down/10"
            >
              <Trash2 className="size-3.5" />
              Delete monitor
            </button>
          </div>
        </form>
      ) : null}
    </>
  );
}
