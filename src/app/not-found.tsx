import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-bg px-6">
      <div className="w-full max-w-[420px] text-center">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-mint">
          404 · Not found
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
          This page went down.
        </h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          The project, monitor or status page you’re looking for doesn’t exist —
          or it was deleted.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/app" className={buttonVariants()}>
            Back to dashboard
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
