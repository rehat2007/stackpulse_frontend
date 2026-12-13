import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your StackPulse workspace."
};

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.02fr_.98fr]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-bg-soft p-10 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(600px_420px_at_20%_10%,color-mix(in_srgb,var(--sp-mint)_12%,transparent),transparent_70%),radial-gradient(500px_400px_at_90%_100%,color-mix(in_srgb,var(--sp-blue)_10%,transparent),transparent_70%)]"
        />
        <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.13]" />

        <Link href="/" className="relative inline-flex items-center gap-2.5">
          <span className="grid size-[30px] place-items-center rounded-[9px] bg-mint text-btn-ink">
            <span className="text-base font-bold">S</span>
          </span>
          <span className="text-[15.5px] font-semibold tracking-[-0.02em]">
            StackPulse
          </span>
        </Link>

        <div className="relative my-auto max-w-[430px] py-10">
          <h2 className="text-[32px] font-semibold leading-[1.16] tracking-[-0.04em]">
            Ship with confidence.
            <br />
            We’ll tell you the moment something{" "}
            <span className="text-mint">breaks.</span>
          </h2>
          <p className="mt-3.5 max-w-[380px] text-[13px] leading-[1.7] text-muted">
            Uptime checks, response-time history and incident alerts for every
            app you run — in one calm dashboard.
          </p>
          <div className="mt-7 flex gap-8 border-t border-line pt-5">
            {[
              { value: "2.4M", label: "checks per day" },
              { value: "30s", label: "detection time" },
              { value: "99.99%", label: "monitor uptime" }
            ].map((stat) => (
              <div key={stat.label}>
                <strong className="block text-xl font-semibold tracking-[-0.03em]">
                  {stat.value}
                </strong>
                <span className="mt-0.5 block text-[10px] text-dim">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-7 flex max-w-[380px] items-center gap-3 rounded-[10px] border border-line bg-panel/70 px-3 py-2.5">
            <CheckCircle2 className="size-4 text-mint" />
            <div>
              <strong className="block text-[11px] font-medium">
                CDN Assets recovered
              </strong>
              <span className="block font-mono text-[9.5px] text-dim">
                HTTP 200 · 10:42:18 UTC · downtime 2m 14s
              </span>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-3 text-[10px] text-dim">
          <span>© 2026 StackPulse</span>
          <span>·</span>
          <span>SOC 2 Type II</span>
          <Link
            href="/status/atlas-labs"
            className="ml-auto text-muted hover:text-ink"
          >
            System status ↗
          </Link>
        </div>
      </aside>

      <main className="relative flex items-center justify-center px-5 py-10">
        <div className="absolute right-5 top-5">
          <ThemeToggle />
        </div>
        <AuthForm defaultEmail={params.email ?? ""} />
      </main>
    </div>
  );
}
