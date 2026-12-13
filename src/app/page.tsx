import type { Metadata } from "next";
import { Hero } from "@/components/marketing/hero";
import {
  CtaBand,
  Features,
  HowItWorks,
  Pricing,
  SiteFooter,
  StatusFeature,
  Testimonial
} from "@/components/marketing/sections";
import { SiteNav } from "@/components/marketing/site-nav";

export const metadata: Metadata = {
  title: "StackPulse — Know the second your app goes down",
  description:
    "Uptime monitoring, incident response and public status pages for developers. Monitor websites and APIs from three regions with 30-second checks."
};

export default function HomePage() {
  return (
    <>
      <SiteNav />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <StatusFeature />
        <Testimonial />
        <Pricing />
        <CtaBand />
      </main>
      <SiteFooter />
    </>
  );
}
