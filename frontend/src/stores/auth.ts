
"use client";

import { create } from "zustand";
import type { User, Tenant } from "@/lib/api/types";
import {
  setTokens,
  clearTokens,
  getAccessToken,
  getRefreshToken,
  ApiRequestError,
} from "@/lib/api/client";
import * as authApi from "@/lib/api/auth";

interface AuthState {
  user: User | null;
  tenant: Tenant | null;
  loading: boolean;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithTenant: (tenantId: string, email: string, password: string) => Promise<void>;
  registerUser: (email: string, password: string, name: string) => Promise<void>;
  setUser: (user: User | null) => void;
  setTenant: (tenant: Tenant | null) => void;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
}

function ls(key: string, val?: any) {
  if (typeof window === "undefined") return null;
  try {
    if (val === undefined) {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : null;
    }
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
  return null;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: ls("auth_user"),
  tenant: ls("tenant"),
  loading: false,
  initialized: false,

  async login(email, password) {
    set({ loading: true });
    try {
      const res = await authApi.login({ email, password });
      setTokens(res.tokens.access_token, res.tokens.refresh_token);
      ls("auth_user", res.user);
      set({ user: res.user, initialized: true });
    } finally {
      set({ loading: false });
    }
  },

  async loginWithTenant(tenantId, email, password) {
    set({ loading: true });
    try {
      const res = await authApi.loginTenant(tenantId, { email, password });
      setTokens(res.tokens.access_token, res.tokens.refresh_token);
      ls("auth_user", res.user);
      set({ user: res.user, initialized: true });
    } finally {
      set({ loading: false });
    }
  },

  async registerUser(email, password, name) {
    set({ loading: true });
    try {
      const res = await authApi.register(null, { email, password, name });
      setTokens(res.tokens.access_token, res.tokens.refresh_token);
      ls("auth_user", res.user);
      set({ user: res.user, initialized: true });
    } finally {
      set({ loading: false });
    }
  },

  setUser(user) {
    ls("auth_user", user);
    set({ user });
  },

  setTenant(tenant) {
    ls("tenant", tenant);
    set({ tenant });
  },

  async logout() {
    const rt = getRefreshToken();
    if (rt) {
      try {
        await authApi.logout(rt);
      } catch {}
    }
    clearTokens();
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("auth_user");
        localStorage.removeItem("tenant");
      } catch {}
    }
    set({ user: null, tenant: null, initialized: true });
  },

  async bootstrap() {
    if (get().initialized) return;

    const token = getAccessToken();
    if (!token) {
      set({ initialized: true });
      return;
    }

    // کاربر از localStorage خونده شده — کاربر رو login‌شده حساب کن
    const cachedUser = ls("auth_user");
    const cachedTenant = ls("tenant");
    if (cachedUser) {
      set({ user: cachedUser, tenant: cachedTenant, initialized: true });
    }

    // بعد تو background تازه‌سازی کن
    try {
      const user = await authApi.me();
      ls("auth_user", user);
      set({ user });
    } catch (e) {
      const isAuthError =
        e instanceof ApiRequestError &&
        (e.status === 401);

      if (isAuthError) {
        clearTokens();
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem("auth_user");
            localStorage.removeItem("tenant");
          } catch {}
        }
        set({ user: null, tenant: null });
      }
      // اگه خطای شبکه بود → کاری نکن، همون cached بمونه
    } finally {
      set({ initialized: true });
    }
  },
}));
