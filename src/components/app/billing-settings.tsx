"use client";

import { Check, CreditCard, ExternalLink, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { useSession } from "@/components/app/session-provider";
import { apiFetch } from "@/lib/api";
import { PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

type Billing = {
  plan: "free" | "pro" | "team";
  status: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  limits: {
    monitors: number;
    minIntervalSec: number;
    historyDays: number;
    seats: number;
  };
  hasCustomer: boolean;
};

export function BillingSettings() {
  const { session } = useSession();
  const [billing, setBilling] = useState<Billing | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setBilling(await apiFetch<Billing>("/billing"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load billing");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function checkout(plan: "pro" | "team") {
    setBusy(plan);
    try {
      const result = await apiFetch<{ url: string }>("/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ plan })
      });
      if (result.url) window.location.href = result.url;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Stripe checkout is not configured yet."
      );
    } finally {
      setBusy(null);
    }
  }

  async function openPortal() {
    setBusy("portal");
    try {
      const result = await apiFetch<{ url: string }>("/billing/portal", {
        method: "POST"
      });
      if (result.url) window.location.href = result.url;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Open the Stripe portal after subscribing."
      );
    } finally {
      setBusy(null);
    }
  }

  const plan = billing?.plan ?? session.workspace.plan;
  const current = PLANS[plan];
  const usagePct = Math.min(
    100,
    Math.round(
      (session.usage.monitors / Math.max(1, billing?.limits.monitors ?? 10)) * 100
    )
  );

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold tracking-[-0.01em]">
                {current.name} plan
              </h2>
              <p className="mt-0.5 text-[11.5px] text-dim">
                {plan === "free"
                  ? "Upgrade to unlock faster checks and more history."
                  : billing?.currentPeriodEnd
                    ? `Renews ${new Date(billing.currentPeriodEnd).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                    : "Billed monthly through Stripe."}
              </p>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[10.5px]",
                plan === "free"
                  ? "bg-panel-3 text-muted"
                  : "bg-up/10 text-up"
              )}
            >
              <i className="size-1.5 rounded-full bg-current" />
              {loading ? "Loading…" : billing?.status ?? plan}
            </span>
          </div>

          <div className="mb-4 flex items-baseline gap-1">
            <span className="text-[32px] font-semibold tracking-[-0.04em]">
              ${current.price}
            </span>
            <span className="text-[11px] text-dim">/ {current.cadence}</span>
          </div>

          <div className="flex items-baseline justify-between text-[11.5px] text-muted">
            <span>Monitors used</span>
            <strong className="font-mono text-xs text-ink">
              {session.usage.monitors} / {billing?.limits.monitors ?? current.monitors}
            </strong>
          </div>
          <div className="my-2 h-1.5 overflow-hidden rounded-full bg-panel-3">
            <span
              className="block h-full rounded-full bg-[linear-gradient(90deg,var(--sp-mint),color-mix(in_srgb,var(--sp-mint)_50%,var(--sp-blue)))]"
              style={{ width: `${usagePct}%` }}
            />
          </div>
          <p className="text-[10.5px] text-dim">
            {billing?.limits.minIntervalSec ?? current.minIntervalSec}s minimum
            interval · {billing?.limits.historyDays ?? current.historyDays}-day
            history · {billing?.limits.seats ?? current.seats} seat
            {(billing?.limits.seats ?? current.seats) === 1 ? "" : "s"}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {plan === "free" ? (
              <Button
                onClick={() => checkout("pro")}
                disabled={busy !== null}
              >
                {busy === "pro" ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
                Start Pro trial
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={openPortal}
                disabled={busy !== null}
              >
                {busy === "portal" ? <Loader2 className="size-4 animate-spin" /> : <ExternalLink className="size-4" />}
                Manage subscription
              </Button>
            )}
            {plan !== "team" ? (
              <Button
                variant="outline"
                onClick={() => checkout("team")}
                disabled={busy !== null}
              >
                {busy === "team" ? <Loader2 className="size-4 animate-spin" /> : null}
                Upgrade to Team
              </Button>
            ) : null}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3.5">
            <h2 className="text-[13px] font-semibold">Plan comparison</h2>
          </CardHeader>
          <div className="grid gap-3 p-4 md:grid-cols-3">
            {(Object.keys(PLANS) as Array<keyof typeof PLANS>).map((key) => (
              <div
                key={key}
                className={cn(
                  "rounded-[10px] border p-3.5",
                  key === plan
                    ? "border-mint/35 bg-mint/[0.04]"
                    : "border-line bg-panel-2/40"
                )}
              >
                <div className="flex items-center justify-between">
                  <strong className="text-[12.5px]">{PLANS[key].name}</strong>
                  {key === plan ? (
                    <span className="text-[9.5px] font-medium text-mint">
                      Current
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 text-[20px] font-semibold tracking-[-0.03em]">
                  ${PLANS[key].price}
                  <span className="text-[10px] font-normal text-dim">
                    /{PLANS[key].cadence}
                  </span>
                </div>
                <ul className="mt-2 flex flex-col gap-1.5 text-[10.5px] text-dim">
                  {PLANS[key].features.slice(0, 4).map((feature) => (
                    <li key={feature} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 size-2.5 shrink-0 text-mint" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <CreditCard className="size-3.5 text-mint" />
            Billing contact
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            {session.user.email}
            <br />
            Receipts and payment failures go to this address.
          </p>
          {billing?.hasCustomer ? (
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 px-0"
              onClick={openPortal}
            >
              Open Stripe portal
            </Button>
          ) : null}
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold">Need help?</div>
          <p className="mt-2 text-[11px] leading-relaxed text-dim">
            Billing is handled by Stripe. Contact support if a payment or
            invoice looks wrong.
          </p>
          <a
            href="mailto:billing@stackpulse.dev"
            className="mt-2 inline-flex text-[11px] font-medium text-mint"
          >
            billing@stackpulse.dev
          </a>
        </Card>
      </div>
    </div>
  );
}
