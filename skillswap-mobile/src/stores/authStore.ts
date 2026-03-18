import { create } from 'zustand';
import { User } from '../types';
import { authService, socketService } from '../services';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    name?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
  }) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  refreshUser: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => {
    set({ user, isAuthenticated: !!user });
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const result = await authService.login(email, password);
      set({
        user: result.user,
        isAuthenticated: true,
        isLoading: false,
      });

      // Connect socket in background (don't await - don't block login)
      socketService.connect().catch((err) => {
        console.warn('Socket connection failed:', err);
      });
      socketService.goOnline(result.user.id);
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const result = await authService.register(data);
      set({
        user: result.user,
        isAuthenticated: true,
        isLoading: false,
      });

      // Connect socket in background (don't await - don't block registration)
      socketService.connect().catch((err) => {
        console.warn('Socket connection failed:', err);
      });
      socketService.goOnline(result.user.id);
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      socketService.disconnect();
      await authService.logout();
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const isAuth = await authService.isAuthenticated();

      if (isAuth) {
        // Try to get cached user first for fast loading
        let user = await authService.getCachedUser();

        // Then fetch fresh data in background
        authService.getCurrentUser().then((freshUser) => {
          if (freshUser) {
            set({ user: freshUser });
          }
        });

        if (user) {
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });

          // Connect socket in background (don't await - don't block auth check)
          socketService.connect().catch((err) => {
            console.warn('Socket connection failed:', err);
          });
          socketService.goOnline(user.id);

          return true;
        }

        // If no cached user, fetch from API
        user = await authService.getCurrentUser();
        if (user) {
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });

          socketService.connect().catch((err) => {
            console.warn('Socket connection failed:', err);
          });
          socketService.goOnline(user.id);

          return true;
        }
      }

      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
      return false;
    } catch (error) {
      console.error('Auth check error:', error);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
      return false;
    }
  },

  refreshUser: async () => {
    const user = await authService.getCurrentUser();
    if (user) {
      set({ user });
    }
  },

  updateUser: (updates) => {
    const { user } = get();
    if (user) {
      set({ user: { ...user, ...updates } });
    }
  },
}));
