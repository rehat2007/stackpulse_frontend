"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";
import { useEffect, useState } from "react";

export function Toaster() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <Sonner
      theme={mounted && resolvedTheme === "light" ? "light" : "dark"}
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        style: {
          background: "var(--sp-panel-3)",
          border: "1px solid var(--sp-line-2)",
          color: "var(--sp-text)"
        }
      }}
    />
  );
}
