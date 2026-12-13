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
import { BillingSettings } from "@/components/app/billing-settings";
import { NotificationsSettings } from "@/components/app/notifications-settings";
import { TeamSettings } from "@/components/app/team-settings";
import { ApiKeysSettings } from "@/components/app/api-keys-settings";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Switch } from "@/components/ui/input";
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

      {tab === "notifications" ? <NotificationsSettings /> : null}
      {tab === "integrations" ? <IntegrationsPanel /> : null}
      {tab === "team" ? <TeamSettings /> : null}
      {tab === "keys" ? <ApiKeysSettings /> : null}
      {tab === "billing" ? <BillingSettings /> : null}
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

function IntegrationsPanel() {
  const channels = [
    { name: "Slack", detail: "#atlas-alerts Ã‚Â· all incidents and recoveries", state: "Connected", icon: MessageSquare },
    { name: "Webhook", detail: "https://hooks.atlas.dev/ops Ã‚Â· signed with HMAC", state: "Connected", icon: Link2 },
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
                defaultValue="whsec_9f2cÃ¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢Ã¢â‚¬Â¢3ab1"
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
              ["Events sent Ã‚Â· 30d", "1,284"],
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
            Read the guide Ã¢â€ â€”
          </button>
        </Card>
      </div>
    </div>
  );
}
