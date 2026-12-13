"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#features", label: "Product" },
  { href: "/#how", label: "How it works" },
  { href: "/#status-pages", label: "Status pages" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/status/atlas-labs", label: "Live status" }
];

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-200",
        scrolled
          ? "border-line/65 bg-bg/75 backdrop-blur-xl backdrop-saturate-150"
          : "border-transparent bg-bg/40 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-6 px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-[7px] px-2.5 py-1.5 text-[12.5px] text-muted transition hover:bg-panel-2 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
          >
            Sign in
          </Link>
          <Link href="/login" className={buttonVariants({ size: "sm" })}>
            Start free
          </Link>
          <button
            type="button"
            className="grid size-8 place-items-center rounded-[8px] text-muted lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-bg px-6 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-[7px] px-3 py-2 text-sm text-muted hover:bg-panel-2 hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="rounded-[7px] px-3 py-2 text-sm text-muted hover:bg-panel-2 hover:text-ink sm:hidden"
            >
              Sign in
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
