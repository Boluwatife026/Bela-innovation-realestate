import type {
  AuditLogEntry,
  AvailabilityStatus,
  ChatMessage,
  ChatThread,
  Property,
  UserRole,
  UserSession,
} from "@/lib/types";

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json.error || "Request failed.",
      };
    }
    return {
      ok: true,
      status: res.status,
      data: json as T,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Network error. Please check your connection.",
    };
  }
}

export const api = {
  health: () => apiFetch<{ status: string; database: string }>("/api/health"),

  me: () => apiFetch<{ user: UserSession | null }>("/api/auth/me"),

  login: (email: string, password: string, role: UserRole) =>
    apiFetch<{ user: UserSession }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    }),

  register: (name: string, email: string, password: string) =>
    apiFetch<{ user: UserSession }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  logout: () =>
    apiFetch<{ ok: boolean }>("/api/auth/logout", {
      method: "POST",
    }),

  getProperties: (includeAll = false) =>
    apiFetch<{ properties: Property[] }>(
      `/api/properties${includeAll ? "?includeAll=true" : ""}`
    ),

  createProperty: (
    payload: Omit<Property, "id" | "createdAt" | "createdBy"> & {
      publishVerified?: boolean;
    }
  ) =>
    apiFetch<{ property: Property }>("/api/properties", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateProperty: (
    id: string,
    payload: Partial<Property> & { availability?: AvailabilityStatus }
  ) =>
    apiFetch<{ property: Property }>(`/api/properties/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteProperty: (id: string) =>
    apiFetch<{ ok: boolean; id: string }>(
      `/api/properties/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    ),

  getSaved: () => apiFetch<{ savedIds: string[] }>("/api/saved"),

  toggleSaved: (propertyId: string) =>
    apiFetch<{ saved: boolean; savedIds: string[] }>("/api/saved", {
      method: "POST",
      body: JSON.stringify({ propertyId }),
    }),

  getThreads: () => apiFetch<{ threads: ChatThread[] }>("/api/threads"),

  openThread: (propertyId: string, initialMessage?: string) =>
    apiFetch<{ thread: ChatThread }>("/api/threads", {
      method: "POST",
      body: JSON.stringify({ propertyId, initialMessage }),
    }),

  sendMessage: (threadId: string, text: string) =>
    apiFetch<{ message: ChatMessage }>(
      `/api/threads/${encodeURIComponent(threadId)}/messages`,
      {
        method: "POST",
        body: JSON.stringify({ text }),
      }
    ),

  getAuditLogs: () => apiFetch<{ auditLogs: AuditLogEntry[] }>("/api/audit"),
};
