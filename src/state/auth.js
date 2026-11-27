import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export const useAuthStore = create((set) => ({
  token: null,
  user: null,
  isHydrated: false, // true after reading SecureStore on app start

  setSession: async (token, user) => {
    await SecureStore.setItemAsync('shopzo_buyer_token', token);
    set({ token, user });
  },

  hydrate: async () => {
    const token = await SecureStore.getItemAsync('shopzo_buyer_token');
    set({ token, isHydrated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('shopzo_buyer_token');
    set({ token: null, user: null });
  },
}));