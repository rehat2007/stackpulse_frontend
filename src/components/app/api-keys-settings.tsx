"use client";

import { Copy, Key, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

type ApiKey = {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  createdAt: string;
};

export function ApiKeysSettings() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [name, setName] = useState("");
  const [scope, setScope] = useState<"read" | "write">("read");
  const [created, setCreated] = useState<{ name: string; key: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setKeys(await apiFetch<ApiKey[]>("/api-keys"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load API keys");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("create");
    try {
      const result = await apiFetch<{ name: string; key: string }>("/api-keys", {
        method: "POST",
        body: JSON.stringify({ name, scopes: [scope] })
      });
      setCreated(result);
      setName("");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create key");
    } finally {
      setBusy(null);
    }
  }

  async function revoke(key: ApiKey) {
    if (!window.confirm(`Revoke ${key.name}? Scripts using it will stop working.`)) return;
    setBusy(key.id);
    try {
      await apiFetch(`/api-keys/${key.id}`, { method: "DELETE" });
      toast.success("API key revoked");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not revoke key");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <Card className="p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold tracking-[-0.01em]">API keys</h2>
            <p className="mt-0.5 text-[11.5px] text-dim">
              Authenticate scripts and integrations. Keys are shown once.
            </p>
          </div>

          {created ? (
            <div className="mb-4 rounded-[10px] border border-mint/25 bg-mint/[0.04] p-3.5">
              <div className="text-[11px] font-medium text-mint">
                {created.name} created — copy it now
              </div>
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-md border border-line bg-bg-soft px-2.5 py-2 font-mono text-[11px] text-ink">
                  {created.key}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(created.key);
                    toast.success("API key copied");
                  }}
                >
                  <Copy className="size-3.5" /> Copy
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setCreated(null)}
                className="mt-2 text-[10.5px] text-dim hover:text-ink"
              >
                I've stored it
              </button>
            </div>
          ) : null}

          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="h-12 animate-pulse rounded-md bg-panel-2" />
              ))}
            </div>
          ) : (
            <div>
              {keys.map((key) => (
                <div
                  key={key.id}
                  className="flex flex-wrap items-center gap-2.5 border-b border-line/65 py-2.5 last:border-b-0"
                >
                  <span className="grid size-[26px] place-items-center rounded-[7px] border border-line bg-panel-2 text-muted">
                    <Key className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block text-[12px] font-medium">{key.name}</strong>
                    <span className="block font-mono text-[10.5px] text-dim">
                      {key.prefix}••••••••
                    </span>
                  </div>
                  <span className="rounded border border-line bg-panel-2 px-1.5 py-0.5 text-[9.5px] uppercase text-dim">
                    {key.scopes.join(" + ")}
                  </span>
                  <span className="text-[10px] text-dim">
                    {key.lastUsedAt
                      ? `used ${new Date(key.lastUsedAt).toLocaleDateString()}`
                      : "never used"}
                  </span>
                  <button
                    type="button"
                    onClick={() => revoke(key)}
                    disabled={busy === key.id}
                    className="grid size-6 place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-down"
                    aria-label={`Revoke ${key.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
              {!keys.length ? (
                <p className="py-6 text-center text-[11px] text-dim">
                  No API keys yet.
                </p>
              ) : null}
            </div>
          )}

          <form onSubmit={create} className="mt-4 flex flex-wrap gap-2">
            <Field label="Key name" htmlFor="api-key-name" className="min-w-[160px] flex-1">
              <Input
                id="api-key-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Production automation"
                required
              />
            </Field>
            <Field label="Scope" htmlFor="api-key-scope">
              <Select
                id="api-key-scope"
                value={scope}
                onChange={(event) => setScope(event.target.value as typeof scope)}
                className="w-[110px]"
              >
                <option value="read">Read only</option>
                <option value="write">Read + write</option>
              </Select>
            </Field>
            <div className="flex items-end">
              <Button type="submit" disabled={busy === "create" || !name}>
                <Plus className="size-4" /> Create key
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Using keys</h2>
          </CardHeader>
          <div className="p-4 text-[10.5px] leading-relaxed text-dim">
            Send the key as <code className="text-muted">Authorization: Bearer</code>.
            Keys are scoped to this workspace. Revoke them immediately if leaked.
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold">Status API</div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            Read-only keys can query monitors, checks and public status payloads.
            Use write scope only for automation that manages monitors.
          </p>
        </Card>
      </div>
    </div>
  );
}
