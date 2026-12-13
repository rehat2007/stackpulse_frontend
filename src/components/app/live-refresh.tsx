"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Lightweight live layer: refreshes Server Component data while the tab is
 * visible. The worker writes checks/incidents independently, so a soft refresh
 * is the most reliable cross-process update without a Redis pub/sub bridge.
 */
export function LiveRefresh({ intervalMs = 30_000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, intervalMs);

    return () => window.clearInterval(interval);
  }, [router, intervalMs]);

  return null;
}
