"use client";

import { Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

export function SubscribeBar({ slug }: { slug: string }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast.error("Enter a valid email address to subscribe.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch(`/status-pages/${slug}/subscribe`, {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setEmail("");
      toast.success(
        "Almost there — check your inbox to confirm your subscription."
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not subscribe right now."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto mt-5 flex max-w-[390px] flex-wrap items-center justify-center gap-2"
    >
      <label htmlFor="status-email" className="sr-only">
        Email address
      </label>
      <input
        id="status-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@company.com"
        required
        className="h-[34px] min-w-[200px] flex-1 rounded-[8px] border border-line-2 bg-panel px-3 text-[11.5px] text-ink placeholder:text-dim focus:border-mint/60 focus:outline-none focus:ring-[3px] focus:ring-mint/12"
      />
      <Button type="submit" variant="outline" size="sm" disabled={loading}>
        <Mail className="size-3.5" />
        {loading ? "Subscribing…" : "Get updates"}
      </Button>
    </form>
  );
}
