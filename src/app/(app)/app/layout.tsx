import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { adaptNotification } from "@/lib/adapters";
import type { ApiNotification } from "@/lib/api-types";
import { getOptional, getSession } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Overview",
  description: "Uptime, response times and incidents at a glance."
};

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const notifications = await getOptional<ApiNotification[]>(
    "/notifications",
    []
  );

  return (
    <AppShell
      session={session}
      notifications={notifications.map(adaptNotification)}
    >
      {children}
    </AppShell>
  );
}
