"use client";

import { createContext, useContext } from "react";
import type { ApiSession } from "@/lib/api-types";
import type { AppNotification } from "@/lib/mock-data";

type SessionContextValue = {
  session: ApiSession;
  notifications: AppNotification[];
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({
  session,
  notifications,
  children
}: SessionContextValue & { children: React.ReactNode }) {
  return (
    <SessionContext.Provider value={{ session, notifications }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}
