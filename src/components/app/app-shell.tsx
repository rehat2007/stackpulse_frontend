import { Sidebar } from "@/components/app/sidebar";
import { Topbar } from "@/components/app/topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <div aria-hidden className="bg-page-glow pointer-events-none fixed inset-0 z-0" />
      <Sidebar />
      <div className="relative z-10 lg:pl-[252px]">
        <Topbar />
        <main className="mx-auto max-w-[1420px] px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
