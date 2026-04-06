"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const useUiStore = create(
  persist(
    (set) => ({
      colorMode: "light",
      mobileNavOpen: false,
      setColorMode: (colorMode) => set({ colorMode }),
      toggleColorMode: () =>
        set((state) => ({
          colorMode: state.colorMode === "dark" ? "light" : "dark",
        })),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
    }),
    {
      name: "hr-policytracker-ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        colorMode: state.colorMode,
      }),
    }
  )
);