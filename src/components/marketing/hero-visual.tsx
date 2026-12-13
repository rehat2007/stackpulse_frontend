"use client";

import { ArrowUpRight, CheckCircle2, TriangleAlert } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ResponseChart } from "@/components/charts/response-chart";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { aggregateSeries, MONITORS } from "@/lib/mock-data";

const ProbeGlobe = dynamic(() => import("@/components/three/probe-globe"), {
  ssr: false,
  loading: () => null
});

const DEMO_BARS = [
  { monitor: MONITORS[0], label: "API Health", pct: "99.99%" },
  { monitor: MONITORS[1], label: "Auth Service", pct: "99.97%" },
  { monitor: MONITORS[2], label: "GraphQL API", pct: "98.42%" }
];

export function HeroVisual() {
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    const capable =
      Boolean(gl) &&
      (navigator.hardwareConcurrency ?? 4) >= 4 &&
      !reduced;
    setCanRender3D(capable);
  }, []);

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-10 -inset-y-16 overflow-hidden opacity-70 [mask-image:radial-gradient(closest-side,#000_35%,transparent_78%)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--sp-mint)_16%,transparent),transparent_75%)]" />
        {canRender3D ? <ProbeGlobe /> : null}
      </div>

      <div className="relative z-10 overflow-hidden rounded-panel border border-line-2 bg-[linear-gradient(180deg,var(--sp-panel)_0%,var(--sp-bg-soft)_100%)] shadow-[0_40px_100px_-30px_rgba(0,0,0,.8),0_0_0_1px_rgba(255,255,255,.02)_inset] [transform:perspective(1600px)_rotateY(-3deg)_rotateX(1.5deg)] max-lg:[transform:none]">
        <div className="flex items-center gap-2 border-b border-line bg-panel-2/60 px-3.5 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <i className="size-[7px] rounded-full bg-red/60" />
            <i className="size-[7px] rounded-full bg-amber/70" />
            <i className="size-[7px] rounded-full bg-up/65" />
          </span>
          <span className="ml-1 font-mono text-[9.5px] text-dim">
            app.stackpulse.dev/overview
          </span>
          <span className="ml-auto flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-up">
            <i className="size-1.5 rounded-full bg-current" />
            Live
          </span>
        </div>

        <div className="flex flex-col gap-3 p-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Monitors up", value: "8", suffix: "/12" },
              { label: "Uptime 30d", value: "99.94", suffix: "%" },
              { label: "Avg response", value: "218", suffix: "ms" }
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-[8px] border border-line bg-panel-2/55 px-2.5 py-2"
              >
                <span className="block text-[8px] uppercase tracking-[0.06em] text-dim">
                  {stat.label}
                </span>
                <strong className="mt-0.5 block text-base font-semibold tracking-[-0.04em]">
                  {stat.value}
                  <small className="ml-0.5 text-[8px] font-normal text-dim">
                    {stat.suffix}
                  </small>
                </strong>
              </div>
            ))}
          </div>

          <div className="rounded-[9px] border border-line bg-panel-2/45 px-2.5 pb-1 pt-2.5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[9px] font-medium text-muted">
                Response time · all monitors
              </span>
              <em className="font-mono text-[8px] not-italic text-mint">
                p50 214 ms
              </em>
            </div>
            <ResponseChart
              data={aggregateSeries("24h")}
              height={108}
              compact
              ariaLabel="Sample response time chart"
            />
          </div>

          <div className="overflow-hidden rounded-[9px] border border-line">
            {DEMO_BARS.map((row) => (
              <div
                key={row.label}
                className="flex items-center gap-2 border-b border-line bg-panel-2/30 px-2.5 py-1.5 last:border-b-0"
              >
                <span
                  className={`size-1.5 rounded-full ${
                    row.monitor.status === "degraded" ? "bg-deg" : "bg-up"
                  }`}
                />
                <span className="flex-1 text-[8.5px] font-medium">
                  {row.label}
                </span>
                <div className="w-[92px] shrink-0">
                  <UptimeBars monitor={row.monitor} days={30} compact />
                </div>
                <span className="w-8 text-right font-mono text-[7.5px] text-dim">
                  {row.pct}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="animate-floaty absolute -top-6 right-3 z-20 flex items-center gap-2.5 rounded-[10px] border border-line-2 bg-panel-3/95 px-3 py-2.5 text-[10px] shadow-float backdrop-blur max-sm:hidden">
        <span className="grid size-6 place-items-center rounded-[6px] bg-down/12 text-down">
          <TriangleAlert className="size-3" />
        </span>
        <span>
          <strong className="block text-[10.5px] font-medium">
            CDN Assets is down
          </strong>
          <span className="block text-[9px] text-dim">
            HTTP 522 · detected 18s ago
          </span>
        </span>
      </div>

      <div className="animate-floaty-reverse absolute -bottom-8 -left-7 z-20 flex items-center gap-2.5 rounded-[10px] border border-line-2 bg-panel-3/95 px-3 py-2.5 text-[10px] shadow-float backdrop-blur max-sm:hidden">
        <span className="grid size-6 place-items-center rounded-[6px] bg-up/12 text-up">
          <CheckCircle2 className="size-3" />
        </span>
        <span>
          <strong className="flex items-center gap-1 text-[10.5px] font-medium">
            Checkout API recovered
            <ArrowUpRight className="size-2.5 text-dim" />
          </strong>
          <span className="block text-[9px] text-dim">
            Downtime 2m 14s · incident closed
          </span>
        </span>
      </div>
    </div>
  );
}
