import { writable } from 'svelte/store';
import type { User } from '@mynd-arena/shared';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

function createAuthStore() {
  const { subscribe, set, update } = writable<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false
  });

  return {
    subscribe,
    login: (user: User, token: string) => {
      localStorage.setItem('auth_token', token);
      set({ user, token, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('auth_token');
      set({ user: null, token: null, isAuthenticated: false });
    },
    initialize: () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        // Validate token and fetch user
        update(state => ({ ...state, token, isAuthenticated: true }));
      }
    }
  };
}

export const auth = createAuthStore();
export const user = writable<User | null>(null);
