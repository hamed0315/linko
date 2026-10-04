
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

export async function register(
  tenantId: string,
  input: RegisterInput
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: input,
    skipAuth: true,
    headers: { "X-Tenant-ID": tenantId },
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
