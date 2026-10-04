
"use client";

import { create } from "zustand";
import type { User, Tenant } from "@/lib/api/types";
import {
  setTokens,
  clearTokens,
  getAccessToken,
  getRefreshToken,
} from "@/lib/api/client";
import * as authApi from "@/lib/api/auth";

interface AuthState {
  user: User | null;
  tenant: Tenant | null;
  loading: boolean;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithTenant: (
    tenantId: string,
    email: string,
    password: string
  ) => Promise<void>;
  registerAndLogin: (
    tenantId: string,
    email: string,
    password: string,
    name: string
  ) => Promise<void>;
  setUser: (user: User | null) => void;
  setTenant: (tenant: Tenant | null) => void;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
}

function saveTenant(t: Tenant | null) {
  if (typeof window === "undefined") return;
  if (t) localStorage.setItem("tenant", JSON.stringify(t));
  else localStorage.removeItem("tenant");
}

function loadTenant(): Tenant | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("tenant");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tenant: null,
  loading: false,
  initialized: false,

  async login(email, password) {
    set({ loading: true });
    try {
      const res = await authApi.login({ email, password });
      setTokens(res.tokens.access_token, res.tokens.refresh_token);
      set({ user: res.user });
    } finally {
      set({ loading: false });
    }
  },

  async loginWithTenant(tenantId, email, password) {
    set({ loading: true });
    try {
      const res = await authApi.loginTenant(tenantId, { email, password });
      setTokens(res.tokens.access_token, res.tokens.refresh_token);
      set({ user: res.user });
    } finally {
      set({ loading: false });
    }
  },

  async registerAndLogin(tenantId, email, password, name) {
    set({ loading: true });
    try {
      const res = await authApi.register(tenantId, { email, password, name });
      setTokens(res.tokens.access_token, res.tokens.refresh_token);
      set({ user: res.user });
    } finally {
      set({ loading: false });
    }
  },

  setUser(user) {
    set({ user });
  },

  setTenant(tenant) {
    saveTenant(tenant);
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
    saveTenant(null);
    set({ user: null, tenant: null });
  },

  async bootstrap() {
    if (get().initialized) return;

    const token = getAccessToken();
    if (!token) {
      set({ initialized: true });
      return;
    }

    try {
      const user = await authApi.me();
      const tenant = loadTenant();
      set({ user, tenant });
    } catch {
      clearTokens();
      saveTenant(null);
      set({ user: null });
    } finally {
      set({ initialized: true });
    }
  },
}));
