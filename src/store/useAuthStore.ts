import { create } from 'zustand';
import { User } from '@/types';
import { apiService } from '@/services/api';
import { useCurrencyStore } from './useCurrencyStore';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  token: null,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
    }),

  setToken: (token) => {
    set({ token });
    if (token) {
      localStorage.setItem('auth-token', token);
    } else {
      localStorage.removeItem('auth-token');
    }
  },

  logout: () => {
    apiService.logout();
    set({
      user: null,
      isAuthenticated: false,
      token: null,
    });
  },

  initializeAuth: async () => {
    const token = localStorage.getItem('auth-token');
    if (token) {
      try {
        const { user } = await apiService.verifyToken();
        set({
          user,
          isAuthenticated: true,
          token,
        });
        try {
          const profile = await apiService.getCustomerProfile(user.id);
          useCurrencyStore.getState().setCurrency(profile.currency || 'ZAR');
        } catch (err) {
          console.error('Failed to load profile for currency:', err);
        }
      } catch (error) {
        localStorage.removeItem('auth-token');
        set({
          user: null,
          isAuthenticated: false,
          token: null,
        });
      }
    }
  },
}));
