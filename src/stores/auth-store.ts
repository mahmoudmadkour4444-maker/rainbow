// Developed by Mahmoud - @MCV_M
// Auth store: tracks current user, fetches /api/auth/session on mount.

import { create } from "zustand";

export interface AuthUser {
  uid: string;
  username: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  fetchSession: () => Promise<void>;
  setUser: (u: AuthUser | null) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (u) => set({ user: u }),
  fetchSession: async () => {
    try {
      set({ loading: true });
      const res = await fetch("/api/auth/session");
      const data = await res.json();
      set({ user: data.user || null, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    set({ user: null });
  },
}));
