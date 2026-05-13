import { create } from "zustand";
import type { User } from "@/shared/types/domain";
import { createUser, deleteUserLogical, fetchUsers, resetUserPassword, toggleUserActive, updateUser } from "./users.service";

interface UsersState {
  users: User[];
  fetchAll: () => Promise<void>;
  create: (payload: { name: string; username: string; password: string; role: "admin" | "empleado" }) => Promise<void>;
  update: (id: string, payload: { name?: string; username?: string; role?: "admin" | "empleado" }) => Promise<void>;
  resetPassword: (id: string, newPassword: string) => Promise<void>;
  toggleActive: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useUsersStore = create<UsersState>((set) => ({
  users: [],
  fetchAll: async () => {
    const users = await fetchUsers();
    set({ users });
  },
  create: async (payload) => {
    await createUser(payload);
    const users = await fetchUsers();
    set({ users });
  },
  update: async (id, payload) => {
    await updateUser(id, payload);
    const users = await fetchUsers();
    set({ users });
  },
  resetPassword: async (id, newPassword) => {
    await resetUserPassword(id, newPassword);
  },
  toggleActive: async (id) => {
    await toggleUserActive(id);
    const users = await fetchUsers();
    set({ users });
  },
  remove: async (id) => {
    await deleteUserLogical(id);
    const users = await fetchUsers();
    set({ users });
  },
}));
