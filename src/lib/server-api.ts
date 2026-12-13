import { cookies } from "next/headers";
import type { ApiSession } from "@/lib/api-types";
import { demoApi, demoEnabled } from "@/lib/demo-api";

const API_URL =
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api/v1";

export class ServerApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ServerApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Server-side API call that forwards the incoming httpOnly session cookies to
 * the Express API. Use this from Server Components and metadata loaders.
 */
export async function serverApi<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  if (demoEnabled) {
    return demoApi(init.method ?? "GET", path) as T;
  }

  const store = await cookies();
  const cookieHeader = store
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
      ...init.headers
    }
  });

  const payload = (await response.json().catch(() => null)) as
    | { data?: T; error?: { code?: string; message?: string; details?: unknown } }
    | null;

  if (!response.ok) {
    throw new ServerApiError(
      response.status,
      payload?.error?.code ?? "REQUEST_FAILED",
      payload?.error?.message ?? "The API request failed.",
      payload?.error?.details
    );
  }

  return (payload?.data ?? payload) as T;
}

export async function getSession(): Promise<ApiSession | null> {
  try {
    return await serverApi<ApiSession>("/auth/me");
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 401) return null;
    throw error;
  }
}

export async function getOptional<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverApi<T>(path);
  } catch {
    return fallback;
  }
}
