"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Switch } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

type Settings = {
  down: boolean;
  recovery: boolean;
  ssl: boolean;
  degraded: boolean;
  weeklyDigest: boolean;
  billing: boolean;
};

const ROWS: Array<[keyof Settings, string, string]> = [
  ["down", "Monitor goes down", "Immediately after a failing quorum of regions."],
  ["recovery", "Monitor recovers", "After three consecutive all-region passes."],
  ["ssl", "SSL certificate expiring", "When a certificate has fewer than 21 days left."],
  ["degraded", "Slow response alerts", "When checks exceed the latency threshold."],
  ["billing", "Billing receipts", "Payment failures and subscription changes."],
  ["weeklyDigest", "Weekly reliability recap", "A Monday summary of uptime and incidents."]
];

export function NotificationsSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ notifications: Settings }>("/settings")
      .then((data) => setSettings(data.notifications))
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "Could not load settings")
      );
  }, []);

  async function toggle(key: keyof Settings, value: boolean) {
    if (!settings) return;
    const previous = settings[key];
    setSettings({ ...settings, [key]: value });
    setBusy(key);
    try {
      await apiFetch("/settings/notifications", {
        method: "PATCH",
        body: JSON.stringify({ [key]: value })
      });
      toast.success("Alert preference saved");
    } catch (error) {
      setSettings((current) => (current ? { ...current, [key]: previous } : current));
      toast.error(error instanceof Error ? error.message : "Could not save preference");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <Card className="p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold tracking-[-0.01em]">Alert preferences</h2>
            <p className="mt-0.5 text-[11.5px] text-dim">
              Choose which events generate an email and in-app notification.
            </p>
          </div>
          {settings ? (
            ROWS.map(([key, title, description]) => (
              <Switch
                key={key}
                label={title}
                description={description}
                checked={settings[key]}
                disabled={busy === key}
                onChange={(value) => toggle(key, value)}
              />
            ))
          ) : (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-md bg-panel-2" />
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="p-4">
          <div className="text-xs font-semibold">Where alerts go</div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            Email goes to the workspace owner. In-app notifications appear in the
            bell menu. Slack, Discord and webhooks are configured in Integrations.
          </p>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold">Quiet hours</div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            Critical downtime alerts always send. Weekly digests follow the
            workspace timezone.
          </p>
        </Card>
      </div>
    </div>
  );
}
