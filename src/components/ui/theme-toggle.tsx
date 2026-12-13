"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isLight = mounted && resolvedTheme === "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      className="grid size-8 place-items-center rounded-[8px] border border-transparent text-muted transition hover:border-line hover:bg-panel-2 hover:text-ink"
    >
      {isLight ? (
        <Sun className="size-[17px]" aria-hidden />
      ) : (
        <Moon className="size-[17px]" aria-hidden />
      )}
    </button>
  );
}
