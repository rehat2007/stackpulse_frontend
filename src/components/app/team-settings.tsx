"use client";

import { Copy, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

type Role = "owner" | "admin" | "engineer" | "viewer";

type TeamMember = {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  role: Role;
  joinedAt: string;
  lastActiveAt?: string;
};

type Invite = {
  id: string;
  email: string;
  role: "admin" | "engineer" | "viewer";
  sentAt: string;
  expiresAt: string;
};

type TeamData = {
  members: TeamMember[];
  invites: Invite[];
  seats: { used: number; limit: number };
  plan: string;
};

export function TeamSettings() {
  const [data, setData] = useState<TeamData | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "engineer" | "viewer">("engineer");
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setData(await apiFetch<TeamData>("/team"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load team");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("invite");
    try {
      const result = await apiFetch<{ acceptUrl?: string }>("/team/invites", {
        method: "POST",
        body: JSON.stringify({ email, role })
      });
      if (result.acceptUrl) {
        await navigator.clipboard?.writeText(result.acceptUrl).catch(() => undefined);
        toast.success("Invite created — a fresh invite link was copied.");
      } else {
        toast.success("Invite sent");
      }
      setEmail("");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not invite member");
    } finally {
      setBusy(null);
    }
  }

  async function changeRole(member: TeamMember, next: Role) {
    setBusy(member.id);
    try {
      await apiFetch(`/team/members/${member.id}`, {
        method: "PATCH",
        body: JSON.stringify({ role: next })
      });
      toast.success(`${member.name} is now ${next}`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change role");
    } finally {
      setBusy(null);
    }
  }

  async function remove(member: TeamMember) {
    if (!window.confirm(`Remove ${member.name} from the workspace?`)) return;
    setBusy(member.id);
    try {
      await apiFetch(`/team/members/${member.id}`, { method: "DELETE" });
      toast.success("Member removed");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove member");
    } finally {
      setBusy(null);
    }
  }

  async function resend(invite: Invite) {
    setBusy(invite.id);
    try {
      const result = await apiFetch<{ acceptUrl?: string }>(
        `/team/invites/${invite.id}/resend`,
        { method: "POST" }
      );
      if (result.acceptUrl) {
        await navigator.clipboard?.writeText(result.acceptUrl).catch(() => undefined);
      }
      toast.success("Invite resent");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not resend invite");
    } finally {
      setBusy(null);
    }
  }

  async function revoke(invite: Invite) {
    setBusy(invite.id);
    try {
      await apiFetch(`/team/invites/${invite.id}`, { method: "DELETE" });
      toast.success("Invite revoked");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not revoke invite");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <Card className="p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold tracking-[-0.01em]">Members</h2>
            <p className="mt-0.5 text-[11.5px] text-dim">
              People with access to this workspace and its monitors.
            </p>
          </div>

          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-12 animate-pulse rounded-md bg-panel-2" />
              ))}
            </div>
          ) : (
            <div>
              {data?.members.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-wrap items-center gap-2.5 border-b border-line/65 py-2.5 last:border-b-0"
                >
                  <Avatar name={member.name} color={member.avatarColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <strong className="block text-[12.5px] font-medium">
                      {member.name}
                    </strong>
                    <span className="block text-[11px] text-dim">{member.email}</span>
                  </div>
                  {member.role === "owner" ? (
                    <span className="rounded border border-line bg-panel-2 px-1.5 py-0.5 text-[10px] text-muted">
                      Owner
                    </span>
                  ) : (
                    <Select
                      aria-label={`Role for ${member.name}`}
                      className="w-[108px]"
                      value={member.role}
                      disabled={busy === member.id}
                      onChange={(event) =>
                        changeRole(member, event.target.value as Role)
                      }
                    >
                      <option value="admin">Admin</option>
                      <option value="engineer">Engineer</option>
                      <option value="viewer">Viewer</option>
                    </Select>
                  )}
                  {member.role !== "owner" ? (
                    <button
                      type="button"
                      onClick={() => remove(member)}
                      disabled={busy === member.id}
                      aria-label={`Remove ${member.name}`}
                      className="grid size-6 place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-down"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          )}

          <form onSubmit={invite} className="mt-4 flex flex-wrap gap-2">
            <Field label="Invite email" htmlFor="team-invite-email" className="min-w-[180px] flex-1">
              <Input
                id="team-invite-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="new@company.com"
                required
              />
            </Field>
            <Field label="Role" htmlFor="team-invite-role">
              <Select
                id="team-invite-role"
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as typeof role)
                }
                className="w-[120px]"
              >
                <option value="engineer">Engineer</option>
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>
            <div className="flex items-end">
              <Button type="submit" disabled={busy === "invite" || !email}>
                <Plus className="size-4" />
                Invite
              </Button>
            </div>
          </form>
          <p className="mt-2 text-[10.5px] text-dim">
            Invites expire after 7 days. Without a configured email provider the
            invite link is copied for you.
          </p>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Pending invites</h2>
            <span className="text-[10px] text-dim">{data?.invites.length ?? 0}</span>
          </CardHeader>
          {data?.invites.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center gap-2.5 border-t border-line px-4 py-3"
            >
              <span className="grid size-[26px] place-items-center rounded-full border border-blue/20 bg-blue/15 text-[9.5px] font-semibold text-blue">
                {entry.email.slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-[11.5px] font-medium">
                  {entry.email}
                </strong>
                <span className="block text-[10px] text-dim">
                  Invited{" "}
                  {new Date(entry.sentAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric"
                  })}{" "}
                  · {entry.role}
                </span>
              </span>
              <button
                type="button"
                onClick={() => resend(entry)}
                disabled={busy === entry.id}
                className="text-[11px] text-muted hover:text-ink"
              >
                <RefreshCw className="mr-1 inline size-3" />
                Resend
              </button>
              <button
                type="button"
                onClick={() => revoke(entry)}
                disabled={busy === entry.id}
                className="text-[11px] text-down hover:underline"
              >
                Revoke
              </button>
            </div>
          ))}
          {data && !data.invites.length ? (
            <div className="px-4 py-8 text-center text-[11px] text-dim">
              No pending invites.
            </div>
          ) : null}
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Seats</h2>
            <span className="text-[10px] capitalize text-dim">
              {data?.plan ?? "free"} plan
            </span>
          </CardHeader>
          <div className="p-4">
            <div className="flex items-baseline justify-between text-[11.5px] text-muted">
              <span>
                {data?.seats.used ?? 0} of{" "}
                {data?.seats.limit === Number.POSITIVE_INFINITY
                  ? "unlimited"
                  : data?.seats.limit ?? 1}{" "}
                seats used
              </span>
            </div>
            <div className="my-2 h-1 overflow-hidden rounded-full bg-panel-3">
              <span
                className="block h-full rounded-full bg-[linear-gradient(90deg,var(--sp-mint),color-mix(in_srgb,var(--sp-mint)_50%,var(--sp-blue)))]"
                style={{
                  width: `${Math.min(
                    100,
                    ((data?.seats.used ?? 0) /
                      Math.max(1, data?.seats.limit ?? 1)) *
                      100
                  )}%`
                }}
              />
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-dim">
              Need more seats? Upgrade to Team for unlimited members and SSO.
            </p>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold">Invite link</div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            Copy the link generated by an invite or resend action. Links are
            single-use and expire after seven days.
          </p>
          <button
            type="button"
            onClick={() =>
              navigator.clipboard?.writeText(window.location.href).catch(() => undefined)
            }
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-mint"
          >
            <Copy className="size-3" /> Copy current page link
          </button>
        </Card>
      </div>
    </div>
  );
}
