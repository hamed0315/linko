
"use client";

import { create } from "zustand";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  message: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
}

interface UIState {
  toasts: Toast[];
  addToast: (t: Omit<Toast, "id">) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  toasts: [],
  addToast: (t) => {
    const id = Math.random().toString(36).slice(2, 9);
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    return id;
  },
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clearToasts: () => set({ toasts: [] }),
}));

// API ساده برای استفاده همه جا
export const toast = {
  success: (message: string, description?: string) =>
    useUIStore.getState().addToast({
      message,
      description,
      variant: "success",
      duration: 3500,
    }),
  error: (message: string, description?: string) =>
    useUIStore.getState().addToast({
      message,
      description,
      variant: "error",
      duration: 5000,
    }),
  info: (message: string, description?: string) =>
    useUIStore.getState().addToast({
      message,
      description,
      variant: "info",
      duration: 3500,
    }),
  warning: (message: string, description?: string) =>
    useUIStore.getState().addToast({
      message,
      description,
      variant: "warning",
      duration: 4000,
    }),
};
