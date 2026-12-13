"use client";

import { ArrowRight, Code2, Eye, EyeOff, Shield } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Logo } from "@/components/ui/logo";
import { ApiError, apiFetch } from "@/lib/api";

type Mode = "signin" | "signup";

const COPY = {
  signin: {
    title: "Welcome back",
    sub: "Sign in to see what’s happening across your stack.",
    submit: "Sign in to dashboard",
    foot: "New to StackPulse?"
  },
  signup: {
    title: "Create your workspace",
    sub: "Start monitoring in under a minute. No credit card required.",
    submit: "Create workspace",
    foot: "Already have an account?"
  }
};

export function AuthForm({
  defaultEmail = "",
  nextPath = "/app"
}: {
  defaultEmail?: string;
  nextPath?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("Alex Rivera");
  const [email, setEmail] = useState(defaultEmail || "alex@atlas.dev");
  const [password, setPassword] = useState("stackpulse-demo");

  const copy = COPY[mode];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      if (mode === "signin") {
        await apiFetch("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password })
        });
      } else {
        await apiFetch("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password })
        });
      }
      toast.success(mode === "signin" ? "Welcome back" : "Workspace created");
      router.push(nextPath);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "We couldn't sign you in. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[392px]">
      <div className="mb-6 flex items-center gap-2.5 lg:hidden">
        <Logo href="/" />
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">
          {copy.title}
        </h1>
        <p className="mt-1.5 text-[12.5px] text-muted">{copy.sub}</p>
      </div>

      <div
        className="mt-5 flex gap-0.5 rounded-[9px] border border-line bg-panel-2 p-[3px]"
        role="tablist"
        aria-label="Authentication mode"
      >
        {(
          [
            ["signin", "Sign in"],
            ["signup", "Create account"]
          ] as [Mode, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => setMode(key)}
            className={`flex-1 rounded-md px-1.5 py-1.5 text-xs font-medium transition ${
              mode === key
                ? "bg-panel-3 text-ink shadow-sm"
                : "text-dim hover:text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            toast.error("GitHub OAuth is not enabled in this deployment.")
          }
        >
          <Code2 className="size-4" />
          GitHub
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => toast.error("SAML SSO is available on the Team plan.")}
        >
          <Shield className="size-4" />
          SSO
        </Button>
      </div>

      <div className="my-4 flex items-center gap-3 text-[10px] uppercase tracking-[0.08em] text-dim">
        <span className="h-px flex-1 bg-line" />
        or continue with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        {mode === "signup" ? (
          <Field label="Full name" htmlFor="auth-name">
            <Input
              id="auth-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Alex Rivera"
              autoComplete="name"
              required
            />
          </Field>
        ) : null}

        <Field label="Work email" htmlFor="auth-email">
          <Input
            id="auth-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            autoComplete="email"
            required
          />
        </Field>

        <Field
          label={
            <span className="flex w-full items-center justify-between">
              Password
              {mode === "signin" ? (
                <button
                  type="button"
                  onClick={() =>
                    toast("Password reset links are sent by the API.")
                  }
                  className="text-[11px] font-medium text-mint hover:underline"
                >
                  Forgot password?
                </button>
              ) : null}
            </span>
          }
          htmlFor="auth-password"
          hint={mode === "signup" ? "Min. 8 characters" : undefined}
        >
          <span className="relative block">
            <Input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••••••"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              minLength={8}
              required
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-dim hover:bg-panel-2 hover:text-muted"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </span>
        </Field>

        <div className="mb-1 flex items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-[11.5px] text-muted">
            <input
              type="checkbox"
              defaultChecked
              className="size-3.5 accent-[var(--sp-mint)]"
            />
            Remember me for 30 days
          </label>
        </div>

        <Button type="submit" className="h-10 text-[13px]" disabled={loading}>
          {loading ? (
            <>
              <span className="size-3.5 animate-spin-slow rounded-full border-2 border-btn-ink/30 border-t-btn-ink" />
              {mode === "signin" ? "Signing in…" : "Creating workspace…"}
            </>
          ) : (
            <>
              {copy.submit}
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-5 text-center text-[11px] text-dim">
        {copy.foot}{" "}
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="text-muted underline underline-offset-2 hover:text-ink"
        >
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-[9px] border border-dashed border-line-2 bg-panel/50 px-3 py-2.5 text-[10.5px] text-dim">
        <span>Just exploring? Use the seeded demo account.</span>
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setEmail("alex@atlas.dev");
            setPassword("stackpulse-demo");
          }}
          className="inline-flex items-center gap-1 font-medium text-mint"
        >
          Fill demo credentials
          <ArrowRight className="size-3" />
        </button>
      </div>

      <p className="mt-5 text-center text-[9.5px] leading-relaxed text-dim">
        By continuing you agree to our{" "}
        <button type="button" className="underline underline-offset-2">
          Terms
        </button>{" "}
        and{" "}
        <button type="button" className="underline underline-offset-2">
          Privacy Policy
        </button>
        .
      </p>
    </div>
  );
}
