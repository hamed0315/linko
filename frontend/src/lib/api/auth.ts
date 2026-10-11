
import { apiFetch } from "./client";
import type { AuthResponse, LoginInput, RegisterInput, User } from "./types";

export async function login(input: LoginInput): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: input,
    skipAuth: true,
  });
}

export async function loginTenant(
  tenantId: string,
  input: LoginInput
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>(`/auth/login/${tenantId}`, {
    method: "POST",
    body: input,
    skipAuth: true,
  });
}

/**
 * register — tenantID اختیاریه.
 * اگه null باشه، کاربر بدون tenant ساخته می‌شه (خالی، بدون کافه).
 * بعداً از پنل، کاربر می‌تونه کافه بسازه.
 */
export async function register(
  tenantId: string | null,
  input: RegisterInput
): Promise<AuthResponse> {
  const headers: Record<string, string> = {};
  if (tenantId) headers["X-Tenant-ID"] = tenantId;

  return apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: input,
    skipAuth: true,
    headers,
  });
}

export async function me(): Promise<User> {
  return apiFetch<User>("/auth/me/me");
}

export async function logout(refreshToken: string): Promise<void> {
  return apiFetch<void>("/auth/logout", {
    method: "POST",
    body: { refresh_token: refreshToken },
  });
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  return apiFetch<void>("/auth/me/change-password", {
    method: "POST",
    body: { current_password: currentPassword, new_password: newPassword },
  });
}
