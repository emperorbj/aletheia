import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { TOKEN_KEY } from '@/lib/config';

type AuthState = {
  token: string | null;
  isLoggedIn: boolean;
  isReady: boolean;
  /** Call once on app start — loads token from phone storage */
  loadToken: () => Promise<void>;
  /** After login/signup — pass the token string from your API */
  saveToken: (token: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  isLoggedIn: false,
  isReady: false,

  loadToken: async () => {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    set({
      token,
      isLoggedIn: !!token,
      isReady: true,
    });
  },

  saveToken: async (token) => {
    await AsyncStorage.setItem(TOKEN_KEY, token);
    set({ token, isLoggedIn: true });
  },

  logout: async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    set({ token: null, isLoggedIn: false });
  },
}));
