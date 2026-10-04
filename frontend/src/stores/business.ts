
"use client";

import { create } from "zustand";

interface BusinessState {
  currentBusinessId: string | null;
  setCurrentBusiness: (id: string | null) => void;
}

export const useBusinessStore = create<BusinessState>((set) => ({
  currentBusinessId: null,
  setCurrentBusiness: (id) => set({ currentBusinessId: id }),
}));
