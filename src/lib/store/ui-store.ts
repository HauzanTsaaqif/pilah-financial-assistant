"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MascotCharacter } from "@/components/mascot/mascot-data";

interface UIState {
  isAddModalOpen: boolean;
  addModalMode: "manual" | "quick" | null;
  isMobileMenuOpen: boolean;
  activeTab: string;
  mascot: MascotCharacter;
  openAddModal: (mode?: "manual" | "quick") => void;
  closeAddModal: () => void;
  toggleMobileMenu: () => void;
  setActiveTab: (tab: string) => void;
  setMascot: (mascot: MascotCharacter) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isAddModalOpen: false,
      addModalMode: null,
      isMobileMenuOpen: false,
      activeTab: "dashboard",
      mascot: "wanita",

      openAddModal: (mode) =>
        set({ isAddModalOpen: true, addModalMode: mode || null }),
      closeAddModal: () =>
        set({ isAddModalOpen: false, addModalMode: null }),
      toggleMobileMenu: () =>
        set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setMascot: (mascot) => set({ mascot }),
    }),
    {
      name: "pilah-ui",
      // only the mascot choice survives a reload
      partialize: (state) => ({ mascot: state.mascot }),
    }
  )
);
