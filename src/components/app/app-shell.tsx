import { LiveRefresh } from "@/components/app/live-refresh";
import { Sidebar } from "@/components/app/sidebar";
import { Topbar } from "@/components/app/topbar";
import { SessionProvider } from "@/components/app/session-provider";
import type { ApiSession } from "@/lib/api-types";
import type { AppNotification } from "@/lib/mock-data";

export function AppShell({
  session,
  notifications,
  children
}: {
  session: ApiSession;
  notifications: AppNotification[];
  children: React.ReactNode;
}) {
  return (
    <SessionProvider session={session} notifications={notifications}>
      <div className="min-h-screen bg-bg">
        <LiveRefresh />
        <div aria-hidden className="bg-page-glow pointer-events-none fixed inset-0 z-0" />
        <Sidebar />
        <div className="relative z-10 lg:pl-[252px]">
          <Topbar />
          <main className="mx-auto max-w-[1420px] px-4 pb-20 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </SessionProvider>
  );
}
