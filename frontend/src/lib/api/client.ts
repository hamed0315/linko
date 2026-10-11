
import type { ApiError } from "./types";
import { useBusinessStore } from "@/stores/business";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export class ApiRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

let accessToken: string | null = null;
let refreshToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

export function setTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  refreshToken = refresh;
  if (typeof window !== "undefined") {
    try {
      if (access) localStorage.setItem("access_token", access);
      else localStorage.removeItem("access_token");
      if (refresh) localStorage.setItem("refresh_token", refresh);
      else localStorage.removeItem("refresh_token");
    } catch {}
  }
}

export function getAccessToken(): string | null {
  if (accessToken) return accessToken;
  if (typeof window !== "undefined") {
    try {
      accessToken = localStorage.getItem("access_token");
    } catch {
      accessToken = null;
    }
  }
  return accessToken;
}

export function getRefreshToken(): string | null {
  if (refreshToken) return refreshToken;
  if (typeof window !== "undefined") {
    try {
      refreshToken = localStorage.getItem("refresh_token");
    } catch {
      refreshToken = null;
    }
  }
  return refreshToken;
}

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
    } catch {}
  }
}

async function doRefresh(): Promise<boolean> {
  const rt = getRefreshToken();
  if (!rt) return false;

  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: rt }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.access_token, data.refresh_token);
    return true;
  } catch {
    return false;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: any;
  skipAuth?: boolean;
  _retry?: boolean;
}

// لیست مسیرهایی که نباید redirect خودکار به /login داشته باشن
const NO_REDIRECT_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, skipAuth, headers, _retry, ...rest } = options;

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const h: HeadersInit = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(headers || {}),
  };

  const token = getAccessToken();
  if (token && !skipAuth) {
    (h as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  // ⚠️ به /auth/* هرگز business header نده (باعث 403 no_tenant می‌شه)
  const isAuthPath = path.startsWith("/auth/");
  const businessId = useBusinessStore.getState().currentBusinessId;
  if (businessId && !skipAuth && !isAuthPath) {
    (h as Record<string, string>)["X-Business-ID"] = businessId;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: h,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  // 401 → تلاش برای refresh
  if (res.status === 401 && !skipAuth && !_retry) {
    if (!refreshPromise) {
      refreshPromise = doRefresh().finally(() => {
        refreshPromise = null;
      });
    }
    const ok = await refreshPromise;
    if (ok) {
      return apiFetch<T>(path, { ...options, _retry: true });
    }

    // refresh fail → پاک کن + redirect به login
    clearTokens();
    if (typeof window !== "undefined") {
      // فقط اگه قبلاً تو login نبودیم و مسیر حساس نبود
      const isAuthPath = NO_REDIRECT_PATHS.some((p) => path.includes(p));
      if (!isAuthPath && !window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    throw new ApiRequestError("session expired", 401);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const err = data as ApiError;
    throw new ApiRequestError(
      err?.message || err?.error || "خطای ناشناخته",
      res.status,
      err?.code
    );
  }

  return data as T;
}
