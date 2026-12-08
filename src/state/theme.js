import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { getColors } from '../theme/colors';

const THEME_KEY = 'shopzo_theme_mode';

export const useThemeStore = create((set, get) => ({
  mode: 'light',
  colors: getColors('light'),
  isHydrated: false,

  hydrate: async () => {
    try {
      const saved = await SecureStore.getItemAsync(THEME_KEY);
      const mode = saved === 'dark' ? 'dark' : 'light';
      set({ mode, colors: getColors(mode), isHydrated: true });
    } catch {
      set({ isHydrated: true });
    }
  },

  setMode: async (mode) => {
    const next = mode === 'dark' ? 'dark' : 'light';
    set({ mode: next, colors: getColors(next) });
    await SecureStore.setItemAsync(THEME_KEY, next);
  },

  toggle: async () => {
    const next = get().mode === 'dark' ? 'light' : 'dark';
    await get().setMode(next);
  },
}));
