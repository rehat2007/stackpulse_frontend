import type { Metadata } from "next";
import {
  Bell,
  BookOpen,
  Check,
  CreditCard,
  Download,
  Headphones,
  Key,
  Link2,
  Mail,
  MessageSquare,
  Plus,
  Send,
  Shield,
  Trash2,
  Users
} from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/page-head";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Switch } from "@/components/ui/input";
import { MEMBERS, RECIPIENTS } from "@/lib/mock-data";
import { getSession } from "@/lib/server-api";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "notifications", label: "Notifications" },
  { key: "integrations", label: "Integrations" },
  { key: "team", label: "Team", count: 3 },
  { key: "keys", label: "API keys", count: 2 },
  { key: "billing", label: "Billing" }
] as const;

type Tab = (typeof TABS)[number]["key"];

export const metadata: Metadata = {
  title: "Settings",
  description: "Alerts, integrations and access for your StackPulse workspace."
};

export default async function SettingsPage({
  searchParams
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const session = await getSession();
  const tab: Tab = TABS.some((item) => item.key === params.tab)
    ? (params.tab as Tab)
    : "notifications";

  return (
    <>
      <PageHead
        eyebrow="Workspace"
        title="Settings"
        sub={
          <>
            Alerts, integrations and access for{" "}
            <strong className="font-medium text-muted">
              {session?.workspace.name ?? "your workspace"}
            </strong>
            .
          </>
        }
        actions={
          <button type="button" className={buttonVariants({ variant: "outline" })}>
            <BookOpen className="size-4" />
            Documentation
          </button>
        }
      />

      <div className="mb-5 flex gap-0.5 overflow-x-auto border-b border-line">
        {TABS.map((item) => (
          <Link
            key={item.key}
            href={`/app/settings?tab=${item.key}`}
            aria-current={tab === item.key ? "page" : undefined}
            className={cn(
              "relative -mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[12.5px] font-medium transition",
              tab === item.key
                ? "border-mint text-ink"
                : "border-transparent text-dim hover:text-muted"
            )}
          >
            {item.label}
            {"count" in item && item.count ? (
              <span className="ml-1.5 font-mono text-[9.5px] text-dim">
                {item.count}
              </span>
            ) : null}
          </Link>
        ))}
      </div>

      {tab === "notifications" ? <NotificationsPanel /> : null}
      {tab === "integrations" ? <IntegrationsPanel /> : null}
      {tab === "team" ? <TeamPanel /> : null}
      {tab === "keys" ? <KeysPanel /> : null}
      {tab === "billing" ? <BillingPanel /> : null}
    </>
  );
}

function SettingsCard({
  title,
  sub,
  children,
  className
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("card p-5", className)}>
      <div className="mb-4">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">{title}</h2>
        {sub ? <p className="mt-0.5 text-[11.5px] text-dim">{sub}</p> : null}
      </div>
      {children}
    </section>
  );
}

function NotificationsPanel() {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <SettingsCard
          title="Alert preferences"
          sub="Choose which events generate an email for this workspace."
        >
          <Switch
            label="Monitor goes down"
            description="Immediately after the first failed check from two or more regions."
            defaultChecked
          />
          <Switch
            label="Monitor recovers"
            description="Follow-up email when three consecutive checks pass again."
            defaultChecked
          />
          <Switch
            label="Degraded performance"
            description="P95 response time exceeds the threshold for 3 checks in a row."
            defaultChecked
          />
          <Switch
            label="SSL certificate expiry"
            description="Warn 30, 14 and 7 days before a certificate expires."
            defaultChecked
          />
          <Switch
            label="Weekly reliability digest"
            description="Uptime summary, slowest endpoints and incident recap every Monday."
          />
          <div className="mt-4 flex justify-start">
            <button type="button" className={buttonVariants()}>
              Save preferences
            </button>
          </div>
        </SettingsCard>

        <SettingsCard
          title="Email recipients"
          sub="Incident emails are sent to everyone listed here."
        >
          {RECIPIENTS.map((email, index) => (
            <div
              key={email}
              className="flex items-center gap-2.5 border-b border-line/65 py-2.5 last:border-b-0"
            >
              <span className="grid size-[26px] place-items-center rounded-full border border-blue/20 bg-blue/15 text-[9.5px] font-semibold text-blue">
                {email.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-[12.5px] font-medium">{email}</strong>
                <span className="block text-[11px] text-dim">
                  {index === 0
                    ? "Workspace owner"
                    : index === 1
                      ? "On-call rotation"
                      : "Engineer"}{" "}
                  · verified
                </span>
              </div>
              <span className="rounded-[5px] bg-up/10 px-1.5 py-0.5 text-[10px] text-up">
                Active
              </span>
              <button
                type="button"
                aria-label={`Remove ${email}`}
                className="grid size-6 place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-down"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
          <div className="mt-3.5 flex flex-wrap gap-2">
            <Input
              type="email"
              placeholder="teammate@atlas.dev"
              aria-label="New recipient email"
              className="min-w-[180px] flex-1"
            />
            <button
              type="button"
              className={buttonVariants({ variant: "outline" })}
            >
              <Plus className="size-4" />
              Add recipient
            </button>
          </div>
        </SettingsCard>

        <SettingsCard
          title="Quiet hours & escalation"
          sub="Reduce noise outside working hours — critical incidents still page on-call."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Quiet hours start" htmlFor="quiet-from">
              <Input id="quiet-from" type="time" defaultValue="22:00" />
            </Field>
            <Field label="Quiet hours end" htmlFor="quiet-to">
              <Input id="quiet-to" type="time" defaultValue="07:00" />
            </Field>
          </div>
          <Field label="Timezone" htmlFor="quiet-tz" className="mt-3">
            <Select id="quiet-tz" defaultValue="America/Los_Angeles">
              <option>UTC</option>
              <option>America/Los_Angeles</option>
              <option>Europe/London</option>
              <option>Asia/Singapore</option>
            </Select>
          </Field>
          <div className="mt-3">
            <Switch
              label="Escalate if unacknowledged"
              description="Page the backup on-call engineer after 5 minutes."
              defaultChecked
            />
            <Switch
              label="Critical incidents bypass quiet hours"
              description="P1 outages always notify email and mobile immediately."
              defaultChecked
            />
          </div>
        </SettingsCard>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Send a test</h2>
          </CardHeader>
          <div className="p-4">
            <p className="text-[11px] leading-relaxed text-dim">
              We’ll deliver a sample incident email to every recipient so you can
              verify deliverability.
            </p>
            <button
              type="button"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "mt-3 w-full"
              )}
            >
              <Send className="size-3.5" />
              Send test notification
            </button>
          </div>
        </Card>
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Delivery log</h2>
            <span className="rounded-[5px] bg-up/10 px-2 py-0.5 text-[10.5px] text-up">
              Healthy
            </span>
          </CardHeader>
          <div className="px-4 pb-3">
            {[
              ["Incident email delivered", "oncall@atlas.dev · 18m ago"],
              ["Recovery email delivered", "alex@atlas.dev · 3h ago"],
              ["SSL warning delivered", "priya@atlas.dev · 1d ago"]
            ].map(([title, meta], index) => (
              <div
                key={title}
                className={cn(
                  "flex items-center gap-2.5 py-2.5",
                  index > 0 && "border-t border-line/65"
                )}
              >
                <span className="grid size-[26px] place-items-center rounded-[7px] bg-up/10 text-up">
                  <Check className="size-3.5" />
                </span>
                <span>
                  <strong className="block text-[11px] font-medium">{title}</strong>
                  <span className="block text-[9.5px] text-dim">{meta}</span>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function IntegrationsPanel() {
  const channels = [
    { name: "Slack", detail: "#atlas-alerts · all incidents and recoveries", state: "Connected", icon: MessageSquare },
    { name: "Webhook", detail: "https://hooks.atlas.dev/ops · signed with HMAC", state: "Connected", icon: Link2 },
    { name: "Discord", detail: "Send a message to a channel when a monitor fails", state: "Connect", icon: Headphones },
    { name: "PagerDuty", detail: "Create incidents in your on-call schedule", state: "Connect", icon: Bell },
    { name: "Microsoft Teams", detail: "Adaptive cards in a Teams channel", state: "Coming soon", icon: Users }
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <SettingsCard
          title="Chat & on-call"
          sub="Route incidents to the tools your team already uses."
        >
          {channels.map((channel) => (
            <div
              key={channel.name}
              className="mb-2 flex items-center gap-3 rounded-[10px] border border-line bg-panel-2 p-3.5 last:mb-0"
            >
              <span className="grid size-[34px] place-items-center rounded-[9px] border border-line bg-panel-3 text-muted">
                <channel.icon className="size-[17px]" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-[12.5px] font-medium">
                  {channel.name}
                </strong>
                <span className="block text-[11px] text-dim">{channel.detail}</span>
              </span>
              {channel.state === "Connected" ? (
                <>
                  <span className="rounded-[5px] bg-up/10 px-2 py-0.5 text-[10px] text-up">
                    Connected
                  </span>
                  <button type="button" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                    Manage
                  </button>
                </>
              ) : channel.state === "Coming soon" ? (
                <span className="rounded bg-panel-3 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.06em] text-dim">
                  Soon
                </span>
              ) : (
                <button type="button" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Connect
                </button>
              )}
            </div>
          ))}
        </SettingsCard>

        <SettingsCard
          title="Custom webhook"
          sub="POST JSON to any endpoint on incident events."
        >
          <Field label="Endpoint URL" htmlFor="webhook-url">
            <Input
              id="webhook-url"
              defaultValue="https://hooks.atlas.dev/ops"
              className="font-mono text-[11px]"
            />
          </Field>
          <Field label="Signing secret" htmlFor="webhook-secret" className="mt-3">
            <div className="relative">
              <Input
                id="webhook-secret"
                readOnly
                defaultValue="whsec_9f2c••••••••••••••••3ab1"
                className="pr-14 font-mono text-[11px]"
              />
              <button
                type="button"
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[11px] text-muted hover:bg-panel-2"
              >
                Copy
              </button>
            </div>
          </Field>
          <button
            type="button"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4")}
          >
            Save webhook
          </button>
        </SettingsCard>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Delivery health</h2>
            <span className="rounded-[5px] bg-up/10 px-2 py-0.5 text-[10.5px] text-up">
              99.98%
            </span>
          </CardHeader>
          <div className="px-4 pb-3">
            {[
              ["Events sent · 30d", "1,284"],
              ["Failed deliveries", "2"],
              ["Last delivery", "18m ago"],
              ["Retry policy", "3 attempts"]
            ].map(([label, value], index) => (
              <div
                key={label}
                className={cn(
                  "flex items-center justify-between gap-3 py-2.5 text-[11.5px]",
                  index > 0 && "border-t border-line/65"
                )}
              >
                <span className="text-dim">{label}</span>
                <strong className="font-mono text-[11px] font-medium text-muted">
                  {value}
                </strong>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <BookOpen className="size-3.5 text-mint" />
            Integration docs
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            Set up Slack, Discord, PagerDuty or a custom endpoint in minutes.
          </p>
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-3"
            )}
          >
            Read the guide ↗
          </button>
        </Card>
      </div>
    </div>
  );
}

function TeamPanel() {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <SettingsCard
          title="Members"
          sub="People with access to this workspace and its monitors."
        >
          {MEMBERS.map((member) => (
            <div
              key={member.email}
              className="flex flex-wrap items-center gap-2.5 border-b border-line/65 py-2.5 last:border-b-0"
            >
              <span className="grid size-[26px] place-items-center rounded-full border border-blue/20 bg-blue/15 text-[9.5px] font-semibold text-blue">
                {member.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-[12.5px] font-medium">
                  {member.name}
                  {member.role === "Owner" ? (
                    <span className="ml-1 font-normal text-dim">(you)</span>
                  ) : null}
                </strong>
                <span className="block text-[11px] text-dim">
                  {member.email} · {member.last}
                </span>
              </div>
              <span className="rounded border border-line bg-panel-2 px-1.5 py-0.5 text-[10px] text-muted">
                {member.role}
              </span>
              <span className="rounded-[5px] bg-up/10 px-1.5 py-0.5 text-[9px] text-up">
                2FA
              </span>
              {member.role !== "Owner" ? (
                <button
                  type="button"
                  aria-label={`Remove ${member.name}`}
                  className="grid size-6 place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-down"
                >
                  <Trash2 className="size-3.5" />
                </button>
              ) : null}
            </div>
          ))}
          <div className="mt-4 flex flex-wrap gap-2">
            <Input
              type="email"
              placeholder="new@atlas.dev"
              aria-label="Invite email"
              className="min-w-[180px] flex-1"
            />
            <Select aria-label="Role" className="w-[120px]" defaultValue="Engineer">
              <option>Engineer</option>
              <option>Viewer</option>
              <option>Admin</option>
            </Select>
            <button type="button" className={buttonVariants()}>
              <Plus className="size-4" />
              Invite
            </button>
          </div>
          <p className="mt-2 text-[10.5px] text-dim">
            Invites expire after 7 days. Members can be removed at any time.
          </p>
        </SettingsCard>

        <SettingsCard
          title="Access control"
          sub="Keep production credentials and alerting safe."
        >
          <Switch
            label="Require two-factor authentication"
            description="All members must enable 2FA before accessing the workspace."
            defaultChecked
          />
          <Switch
            label="Restrict incident deletion"
            description="Only owners and admins can delete incidents and monitors."
            defaultChecked
          />
          <Switch
            label="Allow public status page"
            description="Publish uptime and incident history without authentication."
            defaultChecked
          />
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-3"
            )}
          >
            Save access settings
          </button>
        </SettingsCard>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Seats</h2>
            <span className="text-[10px] text-dim">Pro plan</span>
          </CardHeader>
          <div className="p-4">
            <div className="flex items-baseline justify-between text-[11.5px] text-muted">
              <span>3 of 5 seats used</span>
              <strong className="font-mono text-xs text-ink">60%</strong>
            </div>
            <div className="my-2 h-1 overflow-hidden rounded-full bg-panel-3">
              <span className="block h-full w-[60%] rounded-full bg-[linear-gradient(90deg,var(--sp-mint),color-mix(in_srgb,var(--sp-mint)_50%,var(--sp-blue)))]" />
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-dim">
              Need more seats? Upgrade to Team for unlimited members and SSO.
            </p>
            <Link
              href="/app/settings?tab=billing"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "mt-3 w-full"
              )}
            >
              Upgrade to Team
            </Link>
          </div>
        </Card>
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Pending invites</h2>
          </CardHeader>
          <div className="flex items-center gap-2.5 p-4 pt-2">
            <span className="grid size-[26px] place-items-center rounded-full border border-blue/20 bg-blue/15 text-[9.5px] font-semibold text-blue">
              JD
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-[11.5px] font-medium">
                jamie@atlas.dev
              </strong>
              <span className="block text-[10px] text-dim">
                Invited 2 days ago · Engineer
              </span>
            </span>
            <button type="button" className="text-[11px] text-muted hover:text-ink">
              Resend
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function KeysPanel() {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <SettingsCard
          title="API keys"
          sub="Authenticate scripts and the Status API. Keys are shown once."
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-[11px] text-dim">
              Scope keys to the minimum permissions required.
            </p>
            <button type="button" className={buttonVariants({ size: "sm" })}>
              <Plus className="size-3.5" />
              Create key
            </button>
          </div>
          {[
            ["Production · read + write", "sp_live_7f91", "4c2a", "used 2h ago"],
            ["CI · read only", "sp_live_3b07", "9e18", "used 1d ago"]
          ].map(([name, prefix, suffix, used]) => (
            <div
              key={name}
              className="mb-2 flex flex-wrap items-center gap-2.5 rounded-[8px] border border-line bg-bg-soft px-3 py-2.5 last:mb-0"
            >
              <Key className="size-3.5 text-mint" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium">{name}</div>
                <code className="font-mono text-[11px] text-muted">
                  {prefix}••••••••{suffix}
                </code>
              </div>
              <span className="text-[10.5px] text-dim">{used}</span>
              <button type="button" className="text-[10.5px] text-down hover:underline">
                Revoke
              </button>
            </div>
          ))}
        </SettingsCard>

        <SettingsCard
          title="Status API"
          sub="Query uptime and publish incidents programmatically."
        >
          <div className="rounded-[8px] border border-line bg-bg-soft p-3 font-mono text-[10.5px] leading-[1.8] text-muted">
            <span className="text-dim"># Fetch current status</span>
            <br />
            curl https://api.stackpulse.dev/v1/status \{" "}
            <br />
            &nbsp;&nbsp;-H{" "}
            <span className="text-mint">
              &quot;Authorization: Bearer $SP_KEY&quot;
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Copy example
            </button>
            <span className="text-[10.5px] text-dim">
              Rate limit: 120 req/min · API reference
            </span>
          </div>
        </SettingsCard>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">API usage</h2>
            <span className="rounded-[5px] bg-up/10 px-2 py-0.5 text-[10.5px] text-up">
              Within limits
            </span>
          </CardHeader>
          <div className="p-4">
            <div className="flex items-baseline justify-between text-[11.5px] text-muted">
              <span>Requests · this month</span>
              <strong className="font-mono text-xs text-ink">18,402</strong>
            </div>
            <div className="my-2 h-1 overflow-hidden rounded-full bg-panel-3">
              <span className="block h-full w-[46%] rounded-full bg-mint" />
            </div>
            <div className="text-[10.5px] text-dim">
              46% of 40,000 included requests
            </div>
            <div className="mt-3 border-t border-line pt-1">
              {[
                ["Rate limit", "120/min"],
                ["Last request", "2h ago"],
                ["Key rotation", "90 days"]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-2 text-[11px]"
                >
                  <span className="text-dim">{label}</span>
                  <strong className="font-mono font-medium text-muted">{value}</strong>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Shield className="size-3.5 text-mint" />
            Keep keys safe
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            Never commit API keys to source control. Rotate immediately if a key
            is exposed.
          </p>
        </Card>
      </div>
    </div>
  );
}

function BillingPanel() {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <SettingsCard
          title="Pro plan"
          sub="Billed monthly · renews on Dec 28, 2026"
        >
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-[5px] bg-up/10 px-2 py-0.5 text-[10.5px] text-up">
            <i className="size-1.5 rounded-full bg-current" /> Active
          </span>
          <div className="mb-4 flex items-baseline gap-1">
            <span className="text-[32px] font-semibold tracking-[-0.04em]">$29</span>
            <span className="text-[11px] text-dim">/ month</span>
          </div>
          <div className="flex items-baseline justify-between text-[11.5px] text-muted">
            <span>Health checks used</span>
            <strong className="font-mono text-xs text-ink">1.24M / 2M</strong>
          </div>
          <div className="my-2 h-1.5 overflow-hidden rounded-full bg-panel-3">
            <span className="block h-full w-[62%] rounded-full bg-[linear-gradient(90deg,var(--sp-mint),color-mix(in_srgb,var(--sp-mint)_50%,var(--sp-blue)))]" />
          </div>
          <p className="text-[10.5px] text-dim">
            Resets Dec 28 · extra checks are $0.80 per 100k.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/app/settings?tab=billing"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Change plan
            </Link>
            <button
              type="button"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Manage payment method
            </button>
          </div>
        </SettingsCard>

        <SettingsCard title="Payment method" sub="Used for the monthly subscription.">
          <div className="flex items-center gap-3 rounded-[10px] border border-line bg-panel-2 p-3.5">
            <span className="grid size-[34px] place-items-center rounded-[9px] border border-line bg-panel-3 text-muted">
              <CreditCard className="size-[17px]" />
            </span>
            <span className="flex-1">
              <strong className="block text-[12.5px] font-medium">
                Visa ending in 4242
              </strong>
              <span className="block text-[11px] text-dim">
                Expires 08 / 2029 · Alex Rivera
              </span>
            </span>
            <button type="button" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Update
            </button>
          </div>
        </SettingsCard>

        <Card className="overflow-hidden">
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Invoices</h2>
            <button type="button" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Export all
            </button>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line text-[10px] uppercase tracking-[0.08em] text-dim">
                  <th className="px-4 py-2.5 font-semibold">Invoice</th>
                  <th className="px-4 py-2.5 font-semibold">Date</th>
                  <th className="px-4 py-2.5 font-semibold">Amount</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {[
                  ["INV-2026-1128", "Nov 28, 2026"],
                  ["INV-2026-1028", "Oct 28, 2026"],
                  ["INV-2026-0928", "Sep 28, 2026"]
                ].map(([invoice, date]) => (
                  <tr key={invoice} className="border-b border-line/70 last:border-b-0">
                    <td className="px-4 py-3 font-mono text-[11px]">{invoice}</td>
                    <td className="px-4 py-3 text-muted">{date}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">$29.00</td>
                    <td className="px-4 py-3">
                      <span className="rounded-[5px] bg-up/10 px-2 py-0.5 text-[10px] text-up">
                        Paid
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        aria-label={`Download ${invoice}`}
                        className="grid size-7 place-items-center rounded-md text-muted hover:bg-panel-2"
                      >
                        <Download className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Plan includes</h2>
          </CardHeader>
          <div className="p-4">
            <ul className="flex flex-col gap-2 text-[11.5px] text-muted">
              {[
                "25 monitors · 2M checks / month",
                "30-second check intervals",
                "Email, Slack, Discord & webhook alerts",
                "Public status page with custom domain",
                "90-day check history",
                "5 team seats"
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3 shrink-0 text-mint" />
                  {item}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "mt-3 w-full"
              )}
            >
              Compare plans
            </button>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Mail className="size-3.5 text-mint" />
            Billing contact
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            alex@atlas.dev
            <br />
            Invoices are emailed on the 28th.
          </p>
          <button type="button" className="mt-2 text-[11px] text-muted hover:text-ink">
            Update contact
          </button>
        </Card>
      </div>
    </div>
  );
}
