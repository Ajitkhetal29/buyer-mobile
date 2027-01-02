import { create } from "zustand";

export const useUiStore = create((set) => ({
  hideFooter: false,
  setHideFooter: (hideFooter) => set({ hideFooter }),
}));
