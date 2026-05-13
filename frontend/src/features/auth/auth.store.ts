import { create } from "zustand";
import { loginRequest, meRequest } from "./auth.service";
import type { User } from "@/shared/types/domain";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  login: (username: string, password: string) => Promise<void>;
  hydrate: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem("accessToken"),
  isAuthenticated: Boolean(localStorage.getItem("accessToken")),
  isHydrating: true,
  login: async (username, password) => {
    const data = await loginRequest(username, password);
    localStorage.setItem("accessToken", data.accessToken);
    set({ user: data.user, accessToken: data.accessToken, isAuthenticated: true, isHydrating: false });
  },
  hydrate: async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      set({ user: null, accessToken: null, isAuthenticated: false, isHydrating: false });
      return;
    }
    try {
      const me = await meRequest();
      set({
        user: { id: me.sub, username: me.username, role: me.role },
        accessToken: token,
        isAuthenticated: true,
        isHydrating: false,
      });
    } catch {
      localStorage.removeItem("accessToken");
      set({ user: null, accessToken: null, isAuthenticated: false, isHydrating: false });
    }
  },
  logout: () => {
    localStorage.removeItem("accessToken");
    set({ user: null, accessToken: null, isAuthenticated: false, isHydrating: false });
  },
}));
