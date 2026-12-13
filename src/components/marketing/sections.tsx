import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CreditCard,
  FolderKanban,
  Gauge,
  Globe2,
  Radio,
  Sparkles,
  Terminal,
  TriangleAlert,
  Zap
} from "lucide-react";
import Link from "next/link";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/pill";
import { MONITORS, STATUS_PAGE } from "@/lib/mock-data";
import { PLANS, type PlanKey } from "@/lib/plans";
import { cn } from "@/lib/utils";

export function SectionHeading({
  kicker,
  icon,
  title,
  subtitle
}: {
  kicker: string;
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle: string;
}) {
  return (
    <Reveal className="mx-auto mb-11 max-w-[640px] text-center">
      <div className="mb-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-mint">
        {icon}
        {kicker}
      </div>
      <h2 className="text-[clamp(28px,3.4vw,38px)] font-semibold leading-[1.1] tracking-[-0.04em]">
        {title}
      </h2>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{subtitle}</p>
    </Reveal>
  );
}

const FEATURES = [
  {
    icon: FolderKanban,
    title: "Projects that stay organized",
    body: "Group monitors by app, API or service. See uptime per project, per monitor and across your whole workspace."
  },
  {
    icon: Radio,
    title: "Down in 30 seconds",
    body: "Checks run from three regions every 30 seconds. Two regions must agree before you get paged, so no false alarms."
  },
  {
    icon: Gauge,
    title: "Uptime you can prove",
    body: "Daily uptime bars, SLA targets and error-budget tracking. Show customers exactly how reliable you’ve been."
  },
  {
    icon: Zap,
    title: "Response time history",
    body: "Track p50, p95 and p99 latency. Alert on slow endpoints before they become customer-visible outages."
  },
  {
    icon: TriangleAlert,
    title: "Incidents that explain themselves",
    body: "Every failure opens an incident with a timeline, affected monitors and root cause — updated as you investigate."
  },
  {
    icon: Globe2,
    title: "Status pages, included",
    body: "Publish a branded status page with live components and incident updates. No extra service or subscription."
  }
];

export function Features() {
  return (
    <section id="features" className="py-20 lg:py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <SectionHeading
          kicker="Everything you need"
          icon={<Sparkles className="size-3" />}
          title={
            <>
              Reliability visibility,
              <br />
              without a monitoring team.
            </>
          }
          subtitle="Replace the patchwork of scripts, cron jobs and spreadsheets with one opinionated tool built for developers."
        />
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.04}>
              <article className="card card-hover h-full bg-[linear-gradient(180deg,color-mix(in_srgb,var(--sp-panel)_80%,transparent),color-mix(in_srgb,var(--sp-panel)_40%,transparent))] p-[22px]">
                <span className="mb-3.5 grid size-[34px] place-items-center rounded-[9px] border border-mint/16 bg-mint/8 text-mint">
                  <feature.icon className="size-4" aria-hidden />
                </span>
                <h3 className="text-[13.5px] font-semibold tracking-[-0.01em]">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {feature.body}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    num: "01",
    title: "Add your URL",
    body: "Pick a project, paste the endpoint and choose an interval. GET, HEAD or POST — with the status code you expect.",
    code: "GET https://api.acme.dev/health → 200"
  },
  {
    num: "02",
    title: "We check continuously",
    body: "Probes fan out from US East, US West and EU West. Responses, TLS and latency are stored for every single check.",
    code: "200 OK · 142 ms · 3/3 regions"
  },
  {
    num: "03",
    title: "Get alerted, fix faster",
    body: "Email and chat alerts arrive with context. An incident opens automatically and your status page updates.",
    code: "alert → email · slack · status page"
  }
];

export function HowItWorks() {
  return (
    <section
      id="how"
      className="border-y border-line/55 bg-panel/25 py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1180px] px-6">
        <SectionHeading
          kicker="How it works"
          icon={<Terminal className="size-3" />}
          title="Three steps. Then forget it’s running."
          subtitle="No agents to install, no servers to patch. If it responds over HTTP, StackPulse can watch it."
        />
        <div className="grid gap-7 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <Reveal key={step.num} delay={index * 0.06} className="relative pt-11">
              <div className="absolute left-0 top-0 z-10 grid size-[30px] place-items-center rounded-full border border-mint/25 bg-[color-mix(in_srgb,var(--sp-mint)_8%,var(--sp-bg))] font-mono text-[11px] text-mint">
                {step.num}
              </div>
              {index < STEPS.length - 1 ? (
                <div
                  aria-hidden
                  className="absolute left-9 right-[-28px] top-[15px] hidden h-px bg-[linear-gradient(90deg,var(--sp-line-2),transparent)] lg:block"
                />
              ) : null}
              <h3 className="text-sm font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {step.body}
              </p>
              <code className="mt-2.5 inline-block rounded-[5px] border border-line bg-panel px-2 py-1 font-mono text-[10px] text-mint">
                {step.code}
              </code>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const STATUS_ROWS = [
  { name: "Atlas API", monitor: MONITORS[0] },
  { name: "Atlas Web", monitor: MONITORS[5] },
  { name: "CDN assets", monitor: MONITORS[6] },
  { name: "Checkout", monitor: MONITORS[7] },
  { name: "Documentation", monitor: MONITORS[9] }
];

export function StatusFeature() {
  return (
    <section id="status-pages" className="py-20 lg:py-24">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <Reveal className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-mint">
            <Globe2 className="size-3" />
            Public status
          </div>
          <h2 className="text-[clamp(27px,3vw,36px)] font-semibold leading-[1.12] tracking-[-0.04em]">
            A status page your customers actually trust.
          </h2>
          <p className="mt-3.5 max-w-[440px] text-sm leading-[1.7] text-muted">
            Stop writing “we’re aware of an issue” tweets. Publish live component
            status, incident updates and 90-day uptime — automatically, from the
            same checks that alert your team.
          </p>
          <ul className="mt-5 flex flex-col gap-2.5">
            {[
              "Branded page at status.yourdomain.com",
              "Email subscribers get incident updates",
              "No login required for visitors",
              "Incidents and recovery notes update in real time"
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[12.5px] text-muted"
              >
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-mint" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/status/atlas-labs" className={buttonVariants()}>
              View live status page
              <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ variant: "ghost" })}
            >
              Create yours
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="min-w-0">
          <div className="relative min-w-0">
            <div
              aria-hidden
              className="absolute -inset-5 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--sp-up)_10%,transparent),transparent_75%)]"
            />
            <div className="relative rounded-panel border border-line-2 bg-panel p-5 shadow-float">
              <div className="border-b border-line pb-4 text-center">
                <div className="mx-auto mb-2.5 grid size-[38px] place-items-center rounded-full border border-amber/25 bg-amber/10 text-amber">
                  <TriangleAlert className="size-[17px]" />
                </div>
                <strong className="block text-sm font-semibold">
                  Partial system outage
                </strong>
                <span className="mt-0.5 block text-[10px] text-dim">
                  {STATUS_PAGE.org} · updated 18 seconds ago
                </span>
              </div>
              <div className="mt-1.5">
                {STATUS_ROWS.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center gap-2.5 border-b border-line/55 py-2.5 last:border-b-0"
                  >
                    <div className="w-[96px] shrink-0 sm:w-[110px]">
                      <strong className="block text-[10.5px] font-medium">
                        {row.name}
                      </strong>
                      <span className="block truncate font-mono text-[9px] text-dim">
                        {row.monitor.url.replace(/^https?:\/\//, "")}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <UptimeBars monitor={row.monitor} days={30} compact />
                    </div>
                    <span className="hidden shrink-0 font-mono text-[8.5px] text-muted sm:block">
                      {row.monitor.uptime.toFixed(2)}%
                    </span>
                    <StatusPill
                      status={row.monitor.status}
                      className="shrink-0 px-1.5 py-0.5 text-[8px] sm:text-[8.5px]"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[9px] text-dim">
                <span>90-day uptime · 99.94%</span>
                <span>Powered by StackPulse</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Testimonial() {
  return (
    <section className="border-y border-line/55 py-16">
      <div className="mx-auto max-w-[1180px] px-6">
        <Reveal>
          <div className="flex flex-col items-start gap-8 rounded-card border border-line bg-panel p-8 lg:flex-row lg:items-center">
            <div className="flex-1">
              <blockquote className="text-[15.5px] leading-relaxed tracking-[-0.01em]">
                “We caught a DNS failure{" "}
                <strong className="font-medium text-mint">
                  4 minutes before our first customer email
                </strong>
                . The incident timeline and status page meant we didn’t have to
                write anything from scratch. StackPulse is the first monitoring
                tool the whole team actually looks at.”
              </blockquote>
              <div className="mt-4 flex items-center gap-2.5 text-[11px] text-dim">
                <span className="grid size-[26px] place-items-center rounded-full border border-blue/20 bg-blue/15 text-[9px] font-semibold text-blue">
                  MC
                </span>
                <span>
                  <strong className="font-medium text-muted">Maya Chen</strong> ·
                  CTO at Northwind
                </span>
              </div>
            </div>
            <div className="flex w-full gap-8 border-t border-line pt-5 lg:w-auto lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                { value: "42s", label: "mean alert time" },
                { value: "1,200+", label: "teams monitoring" },
                { value: "99.99%", label: "checker uptime" }
              ].map((stat) => (
                <div key={stat.label}>
                  <strong className="block text-[23px] font-semibold tracking-[-0.04em]">
                    {stat.value}
                  </strong>
                  <span className="mt-0.5 block text-[10px] text-dim">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Pricing() {
  const entries = Object.entries(PLANS) as [
    PlanKey,
    (typeof PLANS)[PlanKey]
  ][];

  return (
    <section id="pricing" className="border-t border-line/55 py-20 lg:py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <SectionHeading
          kicker="Pricing"
          icon={<CreditCard className="size-3" />}
          title="Simple pricing that scales with you."
          subtitle="Start free. Upgrade when you need faster checks, longer history or more teammates. Cancel anytime."
        />
        <div className="grid items-start gap-3 lg:grid-cols-3">
          {entries.map(([key, plan], index) => {
            const featured = "featured" in plan && plan.featured;
            return (
              <Reveal key={key} delay={index * 0.05}>
                <article
                  className={cn(
                    "relative flex h-full flex-col rounded-card border bg-panel p-6",
                    featured
                      ? "border-mint/35 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--sp-mint)_5%,var(--sp-panel)),var(--sp-panel))] shadow-[0_20px_60px_-30px_color-mix(in_srgb,var(--sp-mint)_35%,transparent)] lg:-mt-1 lg:pb-7"
                      : "border-line",
                    featured && "max-lg:order-first"
                  )}
                >
                  {featured ? (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-mint px-2.5 py-[3px] text-[9px] font-semibold uppercase tracking-[0.06em] text-btn-ink">
                      Most popular
                    </span>
                  ) : null}
                  <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">
                    {plan.name}
                  </h3>
                  <div className="mb-1 mt-3 flex items-baseline gap-1">
                    <strong className="text-[34px] font-semibold tracking-[-0.05em]">
                      ${plan.price}
                    </strong>
                    <span className="text-[11px] text-dim">
                      / {plan.cadence}
                    </span>
                  </div>
                  <p className="min-h-8 text-[11px] text-dim">
                    {plan.description}
                  </p>
                  <Link
                    href="/login"
                    className={cn(
                      buttonVariants({
                        variant: featured ? "primary" : "outline"
                      }),
                      "my-4 w-full"
                    )}
                  >
                    {plan.cta}
                    {featured ? <ArrowRight className="size-4" /> : null}
                  </Link>
                  <ul className="flex flex-col gap-2 text-[11.5px] text-muted">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-3 shrink-0 text-mint" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-5 text-center text-[10px] text-dim">
          Prices in USD, billed monthly. All plans include unlimited incident
          alerts and 3 probe regions.
        </p>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-[1180px] px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[20px] border border-mint/20 bg-panel px-6 py-12 text-center lg:px-10 lg:py-16">
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(600px_300px_at_50%_120%,color-mix(in_srgb,var(--sp-mint)_16%,transparent),transparent_70%)]"
            />
            <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.14]" />
            <div className="relative">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-mint/22 bg-mint/6 px-2.5 py-1 text-[11px] text-muted">
                <span className="rounded-[4px] bg-mint/12 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-mint">
                  Free
                </span>
                10 monitors · no credit card
              </div>
              <h2 className="text-[clamp(28px,4vw,42px)] font-semibold leading-[1.08] tracking-[-0.045em]">
                Your next outage shouldn’t
                <br />
                be discovered by a customer.
              </h2>
              <p className="mx-auto mt-3 max-w-[430px] text-sm text-muted">
                Add your first endpoint now. It takes about two minutes — and
                we’ll tell you the moment something breaks.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Link href="/login" className={buttonVariants({ size: "lg" })}>
                  Start monitoring free
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/app"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Explore the demo
                </Link>
              </div>
              <p className="mt-3.5 text-[10px] text-dim">
                No agents · No credit card · Cancel anytime
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line py-11">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2.5">
              <span className="grid size-[30px] place-items-center rounded-[9px] bg-[linear-gradient(150deg,var(--sp-mint),color-mix(in_srgb,var(--sp-mint)_55%,var(--sp-blue)))] text-btn-ink">
                <Zap className="size-4" />
              </span>
              <span className="text-[15.5px] font-semibold tracking-[-0.02em]">
                StackPulse
              </span>
            </span>
            <p className="mt-2.5 max-w-[250px] text-[11.5px] leading-relaxed text-dim">
              Uptime monitoring, incident response and status pages for
              developers who’d rather be shipping.
            </p>
            <div className="mt-3.5 inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-up shadow-[0_0_0_3px_color-mix(in_srgb,var(--sp-up)_15%,transparent)]" />
              <Link href="/status/atlas-labs" className="text-[10.5px] text-muted">
                All systems operational
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-dim">
              Product
            </h4>
            {[
              ["Uptime monitoring", "/app"],
              ["Status pages", "/status/atlas-labs"],
              ["Incident management", "/app/incidents"],
              ["Pricing", "/#pricing"]
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="block py-[3px] text-[11.5px] text-muted hover:text-ink"
              >
                {label}
              </Link>
            ))}
          </div>

          <div>
            <h4 className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-dim">
              Developers
            </h4>
            {[
              ["Documentation", "/app"],
              ["API reference", "/app/settings?tab=keys"],
              ["Changelog", "/app"],
              ["System status", "/status/atlas-labs"]
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="block py-[3px] text-[11.5px] text-muted hover:text-ink"
              >
                {label}
              </Link>
            ))}
          </div>

          <div>
            <h4 className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-dim">
              Company
            </h4>
            {[
              ["About", "/#features"],
              ["Blog", "/"],
              ["Careers", "/"],
              ["Contact", "/"]
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="block py-[3px] text-[11.5px] text-muted hover:text-ink"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4 text-[10.5px] text-dim">
          <span>© 2026 StackPulse, Inc. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-muted">
              Privacy
            </Link>
            <Link href="/" className="hover:text-muted">
              Terms
            </Link>
            <Link href="/" className="hover:text-muted">
              Security
            </Link>
            <Link href="/login" className="text-muted">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
