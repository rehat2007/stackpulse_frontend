"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { HeroVisual } from "@/components/marketing/hero-visual";
import { AvatarStack } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";

export function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targets = root.current?.querySelectorAll("[data-hero-item]");
        if (!targets?.length) return;
        gsap.from(targets, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out"
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section className="relative overflow-hidden pb-10 pt-16 lg:pt-20">
      <div
        aria-hidden
        className="bg-hero-glow pointer-events-none absolute left-1/2 top-[-260px] h-[900px] w-[min(1300px,100vw)] -translate-x-1/2"
      />
      <div className="relative mx-auto max-w-[1180px] px-6">
        <div ref={root} className="grid items-center gap-12 lg:grid-cols-[1.02fr_.98fr] lg:gap-14">
          <div>
            <div
              data-hero-item
              className="inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/6 py-1 pl-[7px] pr-2.5 text-[11px] text-muted"
            >
              <span className="rounded-[4px] bg-mint/12 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-mint">
                New
              </span>
              30-second checks are now live
              <ArrowRight className="size-3 text-dim" aria-hidden />
            </div>

            <h1
              data-hero-item
              className="mt-5 text-[clamp(40px,5vw,62px)] font-semibold leading-[1.02] tracking-[-0.045em]"
            >
              Know the second
              <br />
              your app <span className="text-gradient">goes down.</span>
            </h1>

            <p
              data-hero-item
              className="mt-4 max-w-[510px] text-base leading-relaxed text-muted"
            >
              StackPulse watches your websites and APIs from three regions,
              catches outages in seconds, and turns them into clear incidents,
              uptime reports and a status page your customers can trust.
            </p>

            <form
              data-hero-item
              action="/login"
              method="get"
              className="mt-7 flex max-w-[440px] gap-2 max-sm:flex-col"
            >
              <input
                className="h-[42px] w-full rounded-[8px] border border-line-2 bg-panel px-3 text-[13px] text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
                type="email"
                name="email"
                placeholder="Enter your work email"
                aria-label="Work email"
                required
              />
              <Button type="submit" className="h-[42px] shrink-0">
                Start monitoring free
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </form>

            <div
              data-hero-item
              className="mt-3.5 flex flex-wrap items-center gap-4 text-[10.5px] text-dim"
            >
              {["10 monitors free", "No credit card", "Set up in 2 minutes"].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="size-3 text-mint" aria-hidden />
                    {item}
                  </span>
                )
              )}
            </div>

            <div
              data-hero-item
              className="mt-7 flex items-center gap-2.5 text-[10.5px] text-dim"
            >
              <AvatarStack names={["Maya Chen", "Priya Shah", "Jamie Diaz", "Sam Okafor"]} />
              <span>Trusted by 1,200+ developers at small teams and startups</span>
            </div>

            <p data-hero-item className="mt-4 text-[11px] text-dim">
              Prefer to look around first?{" "}
              <Link href="/app" className="font-medium text-mint hover:underline">
                Explore the live demo
              </Link>
            </p>
          </div>

          <div data-hero-item className="lg:pl-4">
            <HeroVisual />
          </div>
        </div>

        <div className="mt-12 border-t border-line/55 pt-8">
          <p className="text-center text-[10px] uppercase tracking-[0.12em] text-dim">
            Trusted by teams who can’t afford downtime
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-65">
            {["Northwind", "Lumen", "Orbit", "Dovetail", "Kite", "Nimbus"].map(
              (name) => (
                <span
                  key={name}
                  className="text-[13px] font-semibold tracking-[-0.02em] text-muted"
                >
                  {name}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export { buttonVariants };
