import { http } from "@/shared/services/http";
import type { User } from "@/shared/types/domain";

export async function fetchUsers() {
  const response = await http.get<User[]>("/users");
  return response.data;
}

export async function createUser(payload: { name: string; username: string; password: string; role: "admin" | "empleado" }) {
  const response = await http.post<User>("/users", payload);
  return response.data;
}

export async function updateUser(id: string, payload: { name?: string; username?: string; role?: "admin" | "empleado" }) {
  const response = await http.patch<User>(`/users/${id}`, payload);
  return response.data;
}

export async function resetUserPassword(id: string, newPassword: string) {
  const response = await http.patch(`/users/${id}/reset-password`, { newPassword });
  return response.data;
}

export async function toggleUserActive(id: string) {
  const response = await http.patch<User>(`/users/${id}/toggle-active`);
  return response.data;
}

export async function deleteUserLogical(id: string) {
  const response = await http.delete(`/users/${id}`);
  return response.data;
}
