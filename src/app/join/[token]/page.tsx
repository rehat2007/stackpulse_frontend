"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { Logo } from "@/components/ui/logo";

export default function JoinWorkspacePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Accepting your invitation…");

  useEffect(() => {
    let cancelled = false;

    apiFetch<{ workspaceId: string; role: string }>("/team/accept", {
      method: "POST",
      body: JSON.stringify({ token: params.token })
    })
      .then((data) => {
        if (cancelled) return;
        setStatus("success");
        setMessage(`You joined as ${data.role}. Redirecting to your workspace…`);
        setTimeout(() => router.push("/app"), 900);
        router.refresh();
      })
      .catch((error) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace(`/login?next=/join/${params.token}`);
          return;
        }
        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "This invitation is invalid or has expired."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [params.token, router]);

  return (
    <main className="grid min-h-screen place-items-center bg-bg px-5">
      <div className="w-full max-w-[430px] text-center">
        <Logo href="/" />
        <div className="mt-8 rounded-card border border-line bg-panel p-7">
          <div
            className={`mx-auto grid size-12 place-items-center rounded-full border ${
              status === "success"
                ? "border-mint/30 bg-mint/10 text-mint"
                : status === "error"
                  ? "border-down/30 bg-down/10 text-down"
                  : "border-line bg-panel-2 text-muted"
            }`}
          >
            {status === "loading" ? <Loader2 className="size-5 animate-spin" /> : null}
            {status === "success" ? <CheckCircle2 className="size-5" /> : null}
            {status === "error" ? <XCircle className="size-5" /> : null}
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-[-0.03em]">
            {status === "success"
              ? "You're in"
              : status === "error"
                ? "Invite problem"
                : "Joining workspace"}
          </h1>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{message}</p>
          {status === "error" ? (
            <button
              type="button"
              onClick={() => router.push("/app")}
              className="mt-5 text-[12px] font-medium text-mint"
            >
              Back to workspace
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}
